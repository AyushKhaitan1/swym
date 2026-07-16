# Swym ChurnIntel | Churn Risk Merchant Dashboard

A premium, interactive customer success dashboard designed to track merchant health, calculate dynamic churn risk metrics, and trigger pre-populated email playbooks based on telemetry patterns.

---

## 🚀 Live Build & Local Execution

Since this is a fully client-side application compiled in vanilla HTML/CSS/JavaScript with glassmorphic elements, you can open and run it instantly.

### Running Locally
To launch the dashboard on your machine, open a terminal in the root of this project and run:

```bash
# Using Python (recommended)
python -m http.server 8080

# Using Node.js http-server
npx http-server -p 8080
```

Once running, navigate to **`http://localhost:8080`** in your browser.

---

## 📂 File Architecture

The workspace contains the following files:
*   **[`index.html`](file:///c:/Users/DELL/OneDrive/Internships/Swym/index.html)**: The dashboard layout, featuring executive KPI metric summaries, searchable tables, filters (Platform, Plan, Churn Risk Level), and the Merchant Action Hub sidebar.
*   **[`style.css`](file:///c:/Users/DELL/OneDrive/Internships/Swym/style.css)**: The stylesheet containing CSS custom properties (variables) supporting dynamic Light/Dark themes, glassmorphism panel styles, and responsive slider inputs.
*   **[`app.js`](file:///c:/Users/DELL/OneDrive/Internships/Swym/app.js)**: The core script driving the churn scoring engine, containing the mock dataset of 10 diverse merchants, filters state management, dynamic radial graphics generation, and event listeners for the parameter simulator.
*   **[`v1_spec.md`](file:///c:/Users/DELL/OneDrive/Internships/Swym/v1_spec.md)**: The formal specification document capturing the merchant data record schema, the threshold-based scoring weights, and outreach email scripts.

---

## 🎛️ Dynamic Churn Risk Simulator

To prove the accuracy of the churn algorithm without requiring a backend database connection, we built a **Live Parameter Simulator** inside the detail drawer.

### How to use it:
1. Select any merchant row in the directory table.
2. In the right-hand panel, locate the **Live Parameter Simulator** section.
3. Interact with the metrics controls:
   *   Toggle the **Billing Failure** switch (Critical 40-point weight).
   *   Slide the **Wishlist Saves** volume slider (MoM drops $>30\%$ trigger a 30-point weight).
   *   Adjust the **Days Since Last Login** slider (Inactivity $>14$ days triggers a 20-point weight).
   *   Tweak **API Errors** (Technical friction $>20$ errors triggers a 20-point weight).
   *   Increment **Unresolved Support Tickets** (Friction $>1$ unresolved ticket triggers a 10-point weight).
4. Watch the UI react instantly:
   *   The radial gauge recalculates the score in real-time.
   *   The **Risk Status Badge** (Low, Medium, High) changes color and updates.
   *   The list of **Risk Factors Identified** updates to explain *exactly why* the score changed.
   *   The **Recommended Outreach Playbook** updates to match the primary driver of risk.
   *   The **Pre-populated Email Template** changes its subject line and body copy to address the specific issue.
   *   The **Row style and badge** inside the main table update dynamically.
   *   The top **Executive KPIs** (MRR at Risk, Avg Churn Score, At Risk counts) re-aggregate the entire database status in real-time.

---

## 🧠 Churn Scoring Engine Mechanics

The scoring engine evaluates the following active friction weights (capped at 100):

| Risk Metric | Trigger Condition | Score Weight | Action Playbook |
| :--- | :--- | :--- | :--- |
| **Billing Failure** | `billingFailed == true` | **40 points** | Urgent Billing Update Outreach |
| **Core Usage Drop** | Wishlist Saves MoM Drop $> 30\%$ | **30 points** | Optimization Audit Sync |
| **Inactivity** | Days since last login $> 14$ | **20 points** | CSM Product Feature Digest |
| **Technical Friction**| API Errors in last 7 days $> 20$ | **20 points** | Technical Dev Support Outreach |
| **Support Backlog** | Active unresolved tickets $> 1$ | **10 points** | CSM Support Ticket Escalation |

### Churn Risk Classifications:
*   **High Risk (Score $\ge 60$):** Immediate priority. Playbooks focus on high-touch technical support or billing restoration.
*   **Medium Risk (Score $\ge 30$ and $< 60$):** Re-engagement focus. Playbooks focus on optimization advice, feature reviews, and training.
*   **Low Risk (Score $< 30$):** Stable accounts. Playbooks focus on customer nurture and premium feature upsell.
