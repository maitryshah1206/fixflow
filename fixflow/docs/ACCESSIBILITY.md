# Accessibility and responsive review

## Keyboard walkthrough

- Open the home page at 320 CSS pixels. Activate Navigation, use Tab to move through the links and Escape to return to the trigger.
- In the workspace use Skip to content. On narrow screens open the drawer. Tab and Shift+Tab cycle through visible links and buttons. Escape returns focus to the opener. Expand past 920 pixels to dismiss the mobile drawer.
- Open Report bug in the sample workspace. Escape dismisses the dialog and returns focus. Invalid sign-in and registration fields reference their error messages.
- Tab to Scrollable issues to scroll the table independently on narrow screens. Expand Daily counts to read trends without identifying chart colors. The resolution series uses a dashed line.
- Open Settings. Both theme buttons should report the same pressed state. Verify that system reduced-motion preferences suppress CSS animation.
- In DemoMart activate a product link and check that the new heading receives focus. Try the failure selector and change quantity with the keyboard. Confirm that the gift note never appears in the reporter.

## Scope of evidence

The responsive test uses the landing page at 320px, login at 360px, registration at 768px, sample dashboard at 1280px, issues and integration at 320px, analytics at 768px and settings at 375px. It compares document width to viewport width. Internal scrolling remains intentional for wide data tables.

The Chromium project runs axe-core with WCAG 2.0 and 2.1 A and AA tags on those routes and on the open reporter in the linked checkout scenario. Firefox and WebKit repeat the sample keyboard, reflow, issue and theme flows. Database-backed account, provider mock and widget tests run in Chromium. Edge supplies Chromium on Windows.

## Remaining review

Use real assistive technology to check landmark announcements, error descriptions, live status updates, reading order and chart alternatives. Check forced colors, 200% text zoom, OS keyboards and hardware touch devices. Browser engines in Playwright do not reproduce every Safari or mobile device behavior. Automated checks cannot certify WCAG compliance.
