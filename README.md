# Fuse Auto-Rebalance Vault

ERC-4626 vault + off-chain keeper for switching between yield strategies on
Fuse Network:

- **Voltage Lending** adapter
- **Voltage sFUSE liquid staking** adapter

The vault is deliberately self-contained Solidity (no OpenZeppelin imports) so it
can be pasted into Remix. The keeper has no local ABI files and reads everything
from environment variables, so it runs unchanged in GitHub Actions.

## Files

| File | Purpose |
|---|---|
| [`contracts/AutoRebalanceVault.sol`](contracts/AutoRebalanceVault.sol) | ERC-4626 vault, keeper-only `rebalance`, owner-only `emergencyWithdraw` |
| [`contracts/VoltageLendingAdapter.sol`](contracts/VoltageLendingAdapter.sol) | ERC-4626 adapter for the WFUSE reserve on Voltage Lending |
| [`contracts/VoltageSFuseAdapter.sol`](contracts/VoltageSFuseAdapter.sol) | ERC-4626 adapter for Voltage sFUSE liquid staking |
| [`keeper/keeper.py`](keeper/keeper.py) | Multi-strategy APR comparison, cost model, signing, Explorer logging |
| [`.github/workflows/keeper.yml`](.github/workflows/keeper.yml) | 8-hour cron + manual dry-run trigger |

## Important: you need two ERC-4626 adapters

The vault does **not** talk to raw Voltage pools directly. It expects each
strategy to be an **ERC-4626-compatible adapter** with the same `asset()` as the
vault. This is what makes `rebalance`, `previewDeposit`, and `minAmountOut`
work.

Do not set `LENDING_STRATEGY_ADDRESS` to a raw lending pool or a raw DEX pair
unless that contract is already ERC-4626. In the usual case you deploy:

1. `VoltageLendingAdapter` — holds the lending position, exposes ERC-4626 shares,
   and optionally `aprBps()`.
2. `VoltageLpAdapter` — holds the LP position, handles the swap/exit slippage
   internally, exposes ERC-4626 shares, and optionally `aprBps()`.

Both must implement at least:

```solidity
asset()
balanceOf(address)
convertToAssets(uint256)
maxDeposit(address)
previewDeposit(uint256)
deposit(uint256,address)
maxWithdraw(address)
withdraw(uint256,address,address)
redeem(uint256,address,address)
```

`aprBps()` is optional. If present, the keeper prefers it; otherwise it uses the
`LENDING_APR_BPS` / `LP_APR_BPS` repository variables.

## Vault parameters to fill

| Parameter | Where | Value |
|---|---|---|
| `asset_` | Remix constructor | ERC-20 you want to accept (e.g. Fuse USDC/WFUSE; use the real token address) |
| `name_` | Remix constructor | e.g. `Fuse Auto Rebalance Vault` |
| `symbol_` | Remix constructor | e.g. `frVLT` |
| `VAULT_ADDRESS` | GitHub variable | Address of the deployed vault |
| `LENDING_STRATEGY_ADDRESS` | GitHub variable + `setStrategyAllowed` | ERC-4626 Voltage Lending adapter |
| `LP_STRATEGY_ADDRESS` | GitHub variable + `setStrategyAllowed` | ERC-4626 Voltage DEX LP adapter |
| `KEEPER_PRIVATE_KEY` | GitHub **secret** | Private key of the keeper wallet (gas only) |
| keeper address | `setKeeper(address)` | Public address of that same keeper wallet |
| owner / emergency wallet | Remix account | **Separate** wallet, never in GitHub |
| `FUSE_USD_PRICE` | GitHub variable | FUSE price in USD, used to price gas |
| `ASSET_USD_PRICE` | GitHub variable | Asset price in USD (1.0 for a USD stablecoin) |
| `LENDING_APR_BPS` | GitHub variable | Fallback APR, e.g. `850` = 8.50% |
| `LP_APR_BPS` | GitHub variable | Fallback APR, e.g. `1200` = 12.00% |
| `EXPECTED_DURATION_DAYS` | GitHub variable | How long you expect the new strategy to stay better, e.g. `30` |
| `SAFETY_MULTIPLIER` | GitHub variable | e.g. `2.0` |
| `SLIPPAGE_BPS` | GitHub variable | e.g. `50` = 0.50% |
| `GAS_BUFFER_PERCENT` | GitHub variable | e.g. `30` |
| `MAX_GAS_PRICE_GWEI` | GitHub variable | e.g. `50`; the keeper skips above this |
| `RPC_URL` | GitHub variable | `https://rpc.fuse.io/` for mainnet |
| `EXPECTED_CHAIN_ID` | GitHub variable | `122` mainnet / `123` Sparknet |

Values such as `EXPECTED_DURATION_DAYS` and `SAFETY_MULTIPLIER` are economic
assumptions. The defaults are conservative: with 0.5% slippage and a 2x safety
multiplier, a 5% APR advantage must last roughly 2.5 months before it pays for a
switch. Lower `SLIPPAGE_BPS` only after measuring the adapter's real slippage.

## Deploy and configure

1. Deploy the two ERC-4626 adapters with the **same asset** as the vault.
2. Deploy `AutoRebalanceVault(asset, name, symbol)` from the owner wallet.
3. From the owner wallet:
   ```solidity
   setKeeper(KEEPER_ADDRESS);
   setStrategyAllowed(LENDING_ADAPTER, true);
   setStrategyAllowed(LP_ADAPTER, true);
   setMaxSlippageBps(100); // 1% hard ceiling; default is already 100
   ```
4. Optional: `setStrategy(LENDING_ADAPTER)` to deploy existing idle assets into
   the first adapter. If you leave `currentStrategy == address(0)`, the keeper
   will bootstrap into the better allowed strategy on its first profitable run.
5. Fund the keeper wallet with a **small** amount of FUSE. It only pays gas.
6. Add the GitHub secret and variables from the table above.
7. Run the workflow manually with `dry_run = true`; inspect the logs and the
   `estimate_gas` result.
8. Run once with `dry_run = false` on **Sparknet** first, then mainnet.

## How `rebalance` works

The keeper calls:

```solidity
rebalance(newStrategy, abi.encode(minAmountOut, oldAPR, newAPR))
```

`minAmountOut` is the minimum number of **strategy shares** minted by the
ERC-4626 destination. `oldAPR` and `newAPR` are basis points (`850` = 8.50%) and
are emitted for public reporting. They are keeper-reported, not trustless oracle
values.

Inside the vault:

1. `require(isStrategyAllowed[newStrategy])` — the keeper can only move funds to
   an owner-approved adapter.
2. Redeem **all** vault shares from the old strategy to the vault.
3. Read the full idle asset balance.
4. `previewDeposit(amount)` on the new strategy.
5. Enforce the **stricter** of:
   - keeper's `minAmountOut`;
   - `previewShares * (10_000 - maxSlippageBps) / 10_000`.
6. Deposit, verify the strategy pulled exactly `amount`, then update
   `currentStrategy` and emit `Rebalance`.

If any step fails, the whole transaction reverts and the old strategy position
is restored.

`emergencyWithdraw()` redeems all strategy shares to the vault and sets
`currentStrategy = address(0)`. It never deposits into another strategy. If the
strategy itself blocks redemption, no Solidity contract can force the assets out;
the owner must use the adapter's own emergency path.

## Keeper decision rule

```
extra_yield_usd = total_assets_usd
                * (new_apr - old_apr)
                * (EXPECTED_DURATION_DAYS / 365)

switch_cost_usd = gas_cost_usd + slippage_cost_usd
                = (gas_units * gas_price * FUSE_USD_PRICE)
                + (total_assets_usd * SLIPPAGE_BPS / 10_000)

rebalance if extra_yield_usd > switch_cost_usd * SAFETY_MULTIPLIER
```

The keeper reads `aprBps()` from the adapters when available, otherwise uses the
environment fallbacks. It also checks chain id, keeper role, allowlist, strategy
asset, `maxDeposit`, gas price cap, and keeper FUSE balance before sending.

## Voltage Lending adapter (WFUSE)

[`contracts/VoltageLendingAdapter.sol`](contracts/VoltageLendingAdapter.sol) is a
self-contained ERC-4626 adapter for the WFUSE reserve on Voltage Lending (Aave v3
fork). It supplies WFUSE to the pool and holds aTokens; its own shares are a
separate ERC-20.

### Exact Fuse Mainnet addresses

| Contract | Address |
|---|---|
| WFUSE | `0x0BE9e53fd7EDaC9F859882AfdDa116645287C629` |
| Voltage Lending Pool (proxy) | `0xe3eda4b12ae4ACC031E4CF9Eae08ACe6250CED3E` |
| aFuseWFUSE aToken (proxy) | `0x567029Dc3a4434d41a611a52d5FdeB3a50F3aED7` |
| PoolAddressesProvider | `0x72749C8543dD9Ad0A3f7661d09bc40b0315016a2` |
| UI Pool Data Provider | `0x81820666713295494Ae33a260E677faA65dB2F53` |
| WETH Gateway | `0x31cfB6E1DB90379Eb1eACE5f34750a835d819250` |

The pool/aToken values were confirmed by:
- the Voltage frontend config (`LENDING_POOL`, `LENDING_POOL_ADDRESS_PROVIDER`);
- `Pool.getReserveData(WFUSE).aTokenAddress`;
- `aToken.UNDERLYING_ASSET_ADDRESS()` and `aToken.POOL()`.

Because `asset_` is a constructor argument, the same source can be deployed on
Sparknet with Sparknet's WFUSE, pool and aToken. The constructor validates that
the aToken's underlying is `asset_`, that its `POOL()` is `pool_`, and that the
pool's reserve data points to that aToken.

### Constructor arguments

```solidity
VoltageLendingAdapter(
    0x0BE9e53fd7EDaC9F859882AfdDa116645287C629, // asset_ = WFUSE
    0xe3eda4b12ae4ACC031E4CF9Eae08ACe6250CED3E, // pool_
    0x567029Dc3a4434d41a611a52d5FdeB3a50F3aED7, // aToken_
    "Voltage WFUSE Adapter",
    "vWFUSE"
)
```

Register it in the main vault:

```solidity
vault.setStrategyAllowed(ADAPTER, true);
vault.setStrategy(ADAPTER); // optional; otherwise keeper bootstraps
```

Then set GitHub `LENDING_STRATEGY_ADDRESS` to the adapter (not to the raw pool).

The adapter accepts **WFUSE ERC-20 only**, not native FUSE. Wrap native FUSE to
WFUSE before depositing; there is no `receive()`/`fallback()` for ETH.

### APR vs APY

`aprBps()` returns the pool's on-chain `currentLiquidityRate`, i.e. the raw
**APR** in basis points. At the time of testing it was around `6114–6122` bps
(61.14–61.22% APR). Aave UIs often display **APY**, which for this rate is about
84% because of per-second compounding (`e^0.6114 - 1 ≈ 0.843`). If you want the
keeper to use the UI-style APY, call `setAprConfig(true, 8431)` or adapt the
keeper; for comparisons between strategies, use the same convention for both.

At the time of the fork test, `getReserveData(WFUSE)` reported:
active = 1, frozen = 0, paused = 0, supplyCap = 0 (Aave treats 0 as uncapped),
aToken total supply ≈ 2.84M WFUSE, and roughly 1.09M WFUSE of underlying
liquidity held by the aToken. These values change with market activity; re-check
them before deploying.

### Adapter behaviour and limits

- `totalAssets()` = idle WFUSE + `aToken.balanceOf(adapter)`.
- `maxDeposit()` returns 0 if the reserve is inactive, frozen or paused; otherwise
  it returns the remaining Aave supply cap (or `type(uint256).max` if uncapped).
- `maxWithdraw()` is capped by `min(adapter aToken balance, WFUSE held by the
  aToken)`, so it reflects Aave's available liquidity, not just the position.
- Aave's scaled aToken mint can round down by 1 wei; the adapter tolerates that
  and reverts on larger shortfalls.
- The owner can only change the APR fallback (`setAprConfig`). There is no owner
  function that can move WFUSE/aTokens.

### Risk warnings

- Voltage Lending is explicitly a **Beta**. The docs warn about limited liquidity,
  caps and possible bugs.
- It is an Aave v3 fork with a **Supra Oracle** instead of Chainlink. Oracle
  behaviour, liquidation parameters and governance are separate risks.
- The pool and aToken are upgradeable EIP-1967 proxies. A governance/admin upgrade
  can change behaviour.
- Aave liquidity can be borrowed: the adapter may hold a large aToken position but
  only part of it may be withdrawable at once.
- Supply caps, reserve freezes and pauses can block new deposits or withdrawals.
- WFUSE price, utilization and APR are variable; the 84% APY figure is not
  guaranteed.
- The adapter and main vault are not audited. Test on Sparknet and a mainnet fork
  before using real funds.

## Voltage sFUSE adapter

[`contracts/VoltageSFuseAdapter.sol`](contracts/VoltageSFuseAdapter.sol) is the
second ERC-4626 strategy. It accepts WFUSE, unwraps it to native FUSE, stakes via
the Voltage LiquidStakingPool, holds sFUSE, and reverses the process on
withdrawal.

### Why sFUSE and not Solid soFUSE

Solid soFUSE exists, but it is a **BoringVault**, not an ERC-4626 vault. Its
`Teller.bulkWithdraw()` is `requiresAuth` (solver-only); normal users exit through
the `BoringQueue`. That cannot satisfy an instant ERC-4626 `redeem()` inside the
AutoRebalanceVault. Voltage's sFUSE pool has an immediate `withdraw()` path, so
it is the suitable alternative.

### Fuse Mainnet addresses

| Contract | Address |
|---|---|
| WFUSE | `0x0BE9e53fd7EDaC9F859882AfdDa116645287C629` |
| Voltage LiquidStakingPool (proxy) | `0xa3dc222eC847Aac61FB6910496295bF344Ea46be` |
| sFUSE token | `0xb1DD0B683d9A56525cC096fbF5eec6E60FE79871` |
| Fuse Consensus | `0x3014ca10b91cb3D0AD85fEf7A3Cb95BCAc9c0f79` |

The sFUSE token address is read from `LiquidStakingPool.getSFToken()` in the
constructor, so a future token change would require a new adapter deployment.

### Constructor

```solidity
VoltageSFuseAdapter(
    0x0BE9e53fd7EDaC9F859882AfdDa116645287C629, // WFUSE
    0xa3dc222eC847Aac61FB6910496295bF344Ea46be, // LiquidStakingPool
    "Voltage sFUSE Adapter",
    "vsFUSE"
)
```

Deploy from the owner wallet in Remix. An optional web3.py script is provided at
[`scripts/deploy_sfuse_adapter.py`](scripts/deploy_sfuse_adapter.py); it reads
`DEPLOYER_PRIVATE_KEY` from the environment and the prebuilt
[`artifacts/VoltageSFuseAdapter.json`](artifacts/VoltageSFuseAdapter.json).
Do not put the owner key in a file inside the repository.

After deployment, from the owner wallet:

```solidity
vault.setStrategyAllowed(NEW_SFUSE_ADAPTER, true);
```

Then add the adapter to `STRATEGY_LIST` only after it is allowlisted.

### Behaviour

- `deposit`: WFUSE → native FUSE (`IWETH.withdraw`) → `LiquidStakingPool.deposit`.
- `redeem` / `withdraw`: `LiquidStakingPool.withdraw` → native FUSE → WFUSE
  (`IWETH.deposit`).
- `totalAssets` = idle WFUSE + `sFUSE.balanceOf(adapter) * priceRatio / 1e18`.
- `maxDeposit` respects the staking pool pause flag, the consensus per-validator
  max stake, and the safeguard limit when enabled.
- `maxWithdraw` is bounded by the protocol's total staked amount.
- `aprBps` is an annualized estimate from a `priceRatio` snapshot; it needs at
  least one day of elapsed time. The owner can set a manual APR with
  `setAprConfig(true, bps)` and refresh the snapshot with `syncRate()`.
- The adapter has no owner function that can move user funds.

### Risks

- Voltage liquid staking, the LiquidStakingPool proxy and Fuse Consensus are
  separate smart-contract and validator risks.
- Unstaking depends on the consensus/validator withdrawal path; if it is paused
  or liquidity is unavailable, `redeem` reverts.
- `priceRatio` can change with staking rewards and protocol fees; the APR is an
  estimate, not a guarantee.
- Do not send native FUSE directly to the adapter. It accepts native FUSE only
  transiently while wrapping/unwrapping.

## Remix

- Compiler: **0.8.20** (or another 0.8.20+ build).
- EVM version: **paris**. This avoids `PUSH0`; use `shanghai`/`cancun` only if
  you have verified Fuse supports the newer opcodes.
- Optimizer: enabled, runs `200`.
- Both source files are self-contained; compile either one or both together.
  Their internal interface/library names are namespaced so they do not collide.

The sources compiled cleanly with `solc 0.8.20+commit.a1b79de6`. The main vault
core flows were tested on a local Anvil EVM: deposit, auto-deploy, rebalance,
non-keeper revert, slippage revert, partial withdraw, emergency exit, and
strategy switch guard. The lending adapter was additionally tested against a
Fuse mainnet fork using the real Voltage pool and aToken: real `supply`,
`withdraw`, `redeem`, `aprBps()`, `maxDeposit()` and `maxWithdraw()`.

## Sparknet / mainnet checklist

1. Compile and deploy on Sparknet (chain id **123**). Use the Sparknet RPC from
   the current Fuse docs; public endpoints change.
2. Set `EXPECTED_CHAIN_ID=123`, `RPC_URL=<Sparknet RPC>`, and Sparknet vault /
   adapter addresses in GitHub variables.
3. Run the workflow with `dry_run=true`, then `false`.
4. Verify the `Rebalance` event in [Fuse Explorer](https://explorer.fuse.io/).
5. Repeat on mainnet (chain id **122**) with real addresses.
6. Never put the owner/emergency private key in GitHub.

## Security notes

- The keeper wallet holds only gas money. It cannot choose an arbitrary
  recipient; `rebalance` only deposits into an owner-allowlisted strategy.
- The owner/emergency wallet is separate and hardware-backed if possible.
- `rebalance` is `onlyKeeper`; `emergencyWithdraw` is `onlyOwner`.
- Owner can revoke a strategy with `setStrategyAllowed(strategy, false)` and
  replace the keeper with `setKeeper`.
- This is a compact educational implementation, not an audited production
  protocol. Use a professional audit and consider OpenZeppelin 5.x for a large
  TVL deployment.
- The contract has no upgradeability, no pause, no fee, and no arbitrary
  `sweep` function.

## Points & AirDrop

The keeper accrues off-chain points automatically from WFUSE vault deposits:

```text
daily = deposited_wfuse * 1.0
if berry_balance > 0: daily += deposited_wfuse * 0.2
if days_held >= 30: daily += deposited_wfuse * 1.0
daily = min(daily, deposited_wfuse * 2.2)
points += daily * days_passed
```

- State: `/home/container/points.json`
- Cycle: `POINTS_INTERVAL_SECONDS` (default 86400)
- Scan start: `POINTS_FROM_BLOCK`
- Leaderboard/calculator: `/points`
- Airdrop: distributed in phases; early users get a 1.1x bonus.
- `points.json` is committed when the keeper directory contains `.git`.

## BERRY Tokenomics

Total supply: **20,000 BERRY**.

| Category | Share | Amount | Vesting / Notes |
|---|---:|---:|---|
| Team | 25% | 5,000 | 6-month lock + vesting (1/6 per month after unlock) |
| Liquidity | 25% | 5,000 | BERRY/WFUSE pool on Voltage. Locked. |
| AirDrop | 25% | 5,000 | Distributed in phases. Early users get 1.1x bonus. |
| Ecosystem Fund | 12.5% | 2,500 | Partnerships (Solid, Fuse), Bribes, Audit. |
| Vault Liquidity Boost | 12.5% | 2,500 | BerryStaking rewards for bbWFUSE. Spread over 2-3y. |

Site page: `/tokenomics`.
