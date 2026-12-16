# FixFlow · Three-minute demo video

Record a 16:9 browser window with synthetic data. Hide notifications and credentials. Before recording, wake the [API](https://fixflow-api-ms1206.onrender.com/ready), register a test owner at [FixFlow](https://fixflow-ms1206.vercel.app/register), create an empty project, allow DemoMart in Integration and choose Browse catalog. Keep both tabs open. Trim network waits. Leave the mock label visible.

## 0:00–0:20 · The missing evidence

**Show** the catalog, then Studio 01 headphones.

“Imagine a shopper tells you checkout failed. Which page? Which request? Can you reproduce it? Usually, the developer has to ask those questions one at a time. FixFlow lets the shopper send useful evidence with the first report. Let me show you how.”

## 0:20–0:45 · Reproduce

**Click** Add to cart → View cart → apply FLOW10 → Checkout. Type a synthetic gift note, then Place order.

“This is DemoMart, our test store. The coupon worked, but placing the order triggers a simulated service failure. I can see something went wrong. As a shopper, I shouldn’t need developer tools to tell the team what happened.”

## 0:45–1:15 · Review before sending

**Open** Report a bug after the failure appears. Type “Checkout failed for me”. Point to the 503, preview a masked screenshot, check consent and send.

“FixFlow runs inside the page. The preview shows a POST request to the checkout endpoint and a 503 response. The gift note is absent. The optional screenshot shows the layout using shapes. I can remove it, and sending stays disabled until I consent. Now the developer gets both my description and the technical evidence.”

## 1:15–1:40 · Identify a repeat

**Click** Done, retry Place order, wait for the new 503 in the preview, then submit “Checkout failed on retry” with consent. Switch to Issues, open the first report and link the second.

“Different words, same failed request. FixFlow compares text and error signatures inside this project. Here’s the matching signature. I can link these reports while keeping both accounts of what happened.”

## 1:40–2:05 · Separate evidence from inference

**Choose** Analyze issue. Show the mock label, possible causes and suggested tests.

“The 503 is evidence. A timeout is only a hypothesis. This demo uses labeled mock analysis. The optional OpenAI integration validates structured suggestions on the server. I’d check service logs, then test what happens when the shopper retries. If analysis fails, the original ticket is already saved.”

## 2:05–2:35 · Close the loop

**Post** “Reproduced in DemoMart. Simulated failure confirmed.” Mark Resolved, reload, then choose Analytics → DemoMart → checkout 503.

“I’ve documented what I reproduced and marked this example resolved. The saved status survives a reload. Analytics shows the same endpoint behind both reports. I can drill back into the tickets and see which one still needs attention. Resolving this ticket leaves the store simulation available for the next demo.”

## 2:35–3:00 · Integration and close

**Show** the Integration snippet and finish on the production URL.

“A developer installs the widget with one script tag and allows the store’s origin. The public key routes reports. Reading a project requires a signed-in member. Codex helped build and test this workflow across all eight lifecycle stages. Try FixFlow at fixflow-ms1206.vercel.app. Stop chasing bugs. Start fixing them.”

After recording, review the two synthetic reports before running the owner reset. Never reset another project's data.
