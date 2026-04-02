# Helios Stake Page - Fix Process Flow

This document walks through the issues found on the Stake page and the exact steps taken to resolve them. Each fix includes the reasoning, the code change, and visual proof that it works.

---

## Starting Point

Before touching any code, I ran the project and navigated to `/stake` to get a baseline of what was broken. Three issues stood out immediately:

1. The MAX button was using the field's upper-bound limit as its value (e.g., 830 for Stake Length), not 250.
2. The input fields and MAX buttons looked disconnected — different shapes, inconsistent borders, poor alignment.
3. The "Connect To Start Stake" button did nothing when clicked without a wallet connected. It was trying to call `stakeWrite()` directly, which silently fails without an active wallet session.

### Before — Original Stake Page

![Before any fixes — circular MAX buttons, narrow white inputs, disconnected styling](docs/screenshots/01_before_fix.png)

Notice the circular orange MAX buttons that don't visually belong with the rectangular white inputs. The inputs themselves have a white background that clashes hard with the dark card. And the "Connect To Start Stake" button at the bottom? Completely dead if you don't have a wallet connected.

---

## Fix 1: MAX Button Sets Value to 250

### Problem

The `maxButtonClicked` handler in `StakeCount.jsx` was receiving the `max` prop and stuffing it straight into the input. So clicking MAX on Stake Length gave you 830, on Burn Amplifier gave you 20, and on Stake Amount it would use the user's wallet balance (or 0 if disconnected). The task requires clicking MAX to always set 250.

### What Changed

**File:** `src/common/stakecount/StakeCount.jsx`

The handler was simplified — it no longer takes any argument, it just sets 250:

```diff
-    const maxButtonClicked = (max) => {
+    const maxButtonClicked = () => {
         setCheckSuccess(false);
-        setInputValue(max);
+        setInputValue(250);
     };
```

The button's `onClick` was cleaned up to match:

```diff
-    <button className="max_button" onClick={() => maxButtonClicked(max)}>
+    <button className="max_button" onClick={maxButtonClicked}>
```

The input field itself still accepts any typed value through `handleInputChange`. That function validates against the configured min/max bounds just like before, so users aren't locked into 250. The MAX button is just a shortcut.

### Result

After clicking the MAX button next to Stake Amount, the input shows 250 and the Summary panel on the right reflects "HLX in Stake: 250.00":

![MAX button correctly sets input to 250](docs/screenshots/03_max_button_250.png)

And the input still accepts manual entry — here it's been cleared and a custom value typed in:

![Input field accepts custom values beyond the MAX shortcut](docs/screenshots/04_custom_input.png)

---

## Fix 2: Input Field and MAX Button Styling

### Problem

The original styling had a few visual issues:

- The MAX button was fully circular (`border-radius: 30px`) while the input was a plain rectangle. They looked like separate components that happened to be next to each other.
- The input had a white background with a white border, which clashed with the dark `#2b0200` card behind it.
- Heights didn't match. The input used `height: 15px` with `padding: 10px`, while the button had its own padding values. This created visible misalignment.
- The native number spinner arrows were showing, adding unnecessary clutter.

### What Changed

**File:** `src/common/stakecount/StakeCount.style.js`

The input and button were restyled to form one unified control:

- Both elements share `height: 38px` with `box-sizing: border-box` so their rendered size is identical.
- The input gets `border-radius: 5px 0 0 5px` (rounded left side only) and the button gets `border-radius: 0 5px 5px 0` (rounded right side only). Together they form a seamless capsule shape.
- The button's left border is removed (`border-left: none`) so there's no doubled-up line where they meet.
- The input now has `background-color: rgba(0, 0, 0, 0.3)` with `color: #fff` to sit naturally on the dark card.
- Both elements use `#FE9C01` orange borders, consistent with the project's existing design tokens.
- Native number spinners hidden via `-webkit-appearance: none` and `-moz-appearance: textfield`.
- Added a hover effect on the MAX button (`background-color: #d44006`) for better interaction feedback.

### Result

The inputs and buttons now sit flush with consistent sizing across all three rows:

![Styled inputs and MAX buttons — clean, aligned, matching theme](docs/screenshots/02_after_styling.png)

---

## Fix 3: "Connect To Start Stake" Button

### Problem

This one had two layers of broken:

1. **The button was permanently disabled for disconnected users.** The `disabled` prop was set to `!(isConnected && !(stakeLoading || approveLoading || isConfirmed))`. When `isConnected` is `false`, that whole expression evaluates to `true`, so the button was grayed out. There was literally no way for a disconnected user to do anything from the Stake card.

2. **Even if it weren't disabled, the click handler just called `stakeWrite()` directly.** That function needs an active wallet connection to work. Without one, it either throws or does nothing.

### What Changed

**File:** `src/components/stake/StakeContent.jsx`

First, imported RainbowKit's connect modal hook:

```diff
+ import { useConnectModal } from '@rainbow-me/rainbowkit';
```

Initialized it in the component:

```diff
+ const { openConnectModal } = useConnectModal();
```

Fixed the `disabled` logic — the button should only be disabled during active loading states, not when the wallet is disconnected:

```diff
  disabled={
-     !(isConnected && !(stakeLoading || approveLoading || isConfirmed))
+     isConnected && (stakeLoading || approveLoading || isConfirmed)
  }
```

And the click handler now routes disconnected users to the wallet modal first:

```diff
  onClick={() => {
+     if (!isConnected) {
+         openConnectModal();
+         return;
+     }
      stakeAmplifier && stakeAmplifier > 0
          ? aproveAndWrite()
          : stakeWrite({ from: address });
  }}
```

The flow is straightforward: if you're not connected, clicking the button opens the wallet selector. Once you connect, the button text changes to "Start Stake" and clicking it runs the actual staking logic.

### Result

Clicking "Connect To Start Stake" while disconnected now opens the RainbowKit wallet modal with all nine configured providers:

![Wallet connection modal opens with MetaMask, WalletConnect, Rainbow, Coinbase, etc.](docs/screenshots/05_wallet_modal.png)

---

## Files Modified

| File | What Changed |
|------|-------------|
| `src/common/stakecount/StakeCount.jsx` | MAX button handler hardcoded to 250, click prop simplified |
| `src/common/stakecount/StakeCount.style.js` | Input + button restyled as unified control, dark theme, hidden spinners |
| `src/components/stake/StakeContent.jsx` | Imported `useConnectModal`, button opens wallet modal when disconnected |

---

## Testing Summary

All three fixes were verified in the browser after the dev server auto-reloaded:

| Test | Expected | Actual | Status |
|------|----------|--------|--------|
| Click MAX on Stake Amount | Input shows 250 | Shows 250, summary shows 250.00 | Pass |
| Click MAX on Stake Length | Input shows 250 | Shows 250 | Pass |
| Click MAX on Burn Amplifier | Input shows 250 | Shows 250 | Pass |
| Type custom value in any input | Input accepts the value | Accepted 1234 without issue | Pass |
| Click "Connect To Start Stake" (disconnected) | Wallet modal opens | Modal opens with all 9 providers | Pass |
| Navigate to other pages after changes | No crashes or regressions | Dashboard, Mine, Reward Pools all load fine | Pass |

---

## Verification Recording

The full browser interaction during testing was captured as a video:

![Full verification walkthrough — MAX button, custom input, wallet modal](docs/screenshots/06_verification_recording.webp)
