# Merchant Churn Risk Dashboard - V1 Specification

This document defines the data model, mathematical logic, and UX design guidelines for the Churn Churn-Risk Dashboard.

---

## 1. Merchant Record Structure

The dashboard tracks merchants based on product telemetry, billing statuses, support requests, and demographic metadata. The formal shape of the `MerchantRecord` is defined below:

```json
{
  "id": "string",
  "name": "string",
  "domain": "string",
  "platform": "Shopify | BigCommerce | Magento | Custom",
  "plan": "Basic | Professional | Premium | Enterprise",
  "joinedDate": "YYYY-MM-DD",
  "mrr": "number (USD)",
  "metrics": {
    "appLoads30d": "number",
    "wishlistAdds30d": "number",
    "wishlistAddsPrev30d": "number",
    "apiErrors7d": "number",
    "supportTicketsOpened30d": "number",
    "supportTicketsUnresolved": "number",
    "daysSinceLastLogin": "number",
    "billingFailed": "boolean"
  },
  "churnScore": "number (0-100)",
  "riskLevel": "Low | Medium | High",
  "churnFactors": [
    "string"
  ],
  "recommendedAction": {
    "action": "string",
    "details": "string",
    "priority": "Low | Medium | High",
    "emailTemplate": "string"
  }
}
```

---

## 2. Risk Evaluation Engine (Scoring Rules)

A merchant’s Churn Risk Score is computed dynamically by checking their current metrics against threshold-based rules. The maximum score is capped at 100.

### Signals and Weighted Values

1. **Billing Failure (Weight: 40 points)**
   - *Trigger:* `metrics.billingFailed == true`
   - *Rationale:* Failed card charges or unpaid invoices are immediate precursors to cancellation.

2. **Core Usage Drop (Weight: 30 points)**
   - *Trigger:* `metrics.wishlistAddsPrev30d > 0` AND `(metrics.wishlistAdds30d / metrics.wishlistAddsPrev30d) < 0.70`
   - *Rationale:* A year-over-year or month-over-month drop in wishlist activity of 30% or more indicates that the value proposition of Swym is failing, or that the integration has been broken or removed on the storefront.

3. **Inactivity (Weight: 20 points)**
   - *Trigger:* `metrics.daysSinceLastLogin > 14`
   - *Rationale:* Inactivity on the merchant portal signals that the store management is disengaged.

4. **Technical Friction (Weight: 20 points)**
   - *Trigger:* `metrics.apiErrors7d > 20`
   - *Rationale:* API errors trigger widget failures, degrading consumer store experiences and frustrating the merchant.

5. **Outstanding Support Issues (Weight: 10 points)**
   - *Trigger:* `metrics.supportTicketsUnresolved > 1`
   - *Rationale:* Active backlog indicates support fatigue, unresolved technical difficulties, or a build-up of frustration.

### Risk Level Classification
- **High Risk:** $\text{Score} \ge 60$ or `billingFailed == true` AND $\text{Score} \ge 40$
- **Medium Risk:** $\text{Score} \ge 30$ and $\text{Score} < 60$
- **Low Risk:** $\text{Score} < 30$

---

## 3. Recommended Actions (Remediation Plays)

The recommended next step is determined by finding the active risk signal with the *highest weight*. If no risk signals are active (Score = 0), the merchant is healthy, and the recommendation is to upsell or nurture.

### Playbooks & Email Templates

#### A. Playbook: Urgent Billing Intervention (Primary: Billing Failure)
- **Action:** Billing Update Outreach
- **Details:** Notify CSM to reach out with a billing update link and check if they need assistance updating their card.
- **Priority:** High
- **Template:**
  > Subject: Urgent: Problem with your Swym Subscription billing for {{merchant_name}}
  > 
  > Hi {{merchant_name}} Team,
  > 
  > We noticed that the recent billing cycle for your Swym application failed to process. To ensure that your customers don't lose access to their wishlists, could you please review and update your payment method?
  > 
  > You can update it here: https://swym.it/dashboard/billing
  > 
  > Let us know if you need any help!

#### B. Playbook: Value Optimization Review (Primary: Usage Drop)
- **Action:** Optimization Sync Outreach
- **Details:** Propose a conversion optimization call to review widget placement and recommend tips to boost engagement.
- **Priority:** High
- **Template:**
  > Subject: Quick tip to boost wishlist engagement on {{merchant_name}}
  > 
  > Hi {{merchant_name}} Team,
  > 
  > Looking at your Swym analytics, we noticed a drop in wishlist saves over the last few weeks. Often, simple layout tweaks (like placing the wishlist icon closer to the 'Add to Cart' button) can yield a 2x increase in saves.
  > 
  > Would you be open to a quick 10-minute audit where we review your current setup and share what's working best for similar brands?
  > 
  > Book a time here: https://calendly.com/swym-csm

#### C. Playbook: Developer Support Audit (Primary: Technical Friction)
- **Action:** Assign Tech Audit
- **Details:** Instruct a developer support specialist to investigate the merchant's store console errors and resolve JS conflicts.
- **Priority:** Medium
- **Template:**
  > Subject: Technical check-in: Wishlist errors detected on {{merchant_name}}
  > 
  > Hi {{merchant_name}} Team,
  > 
  > Our automated monitoring detected a spike in API errors on your store's wishlist widget. These errors are usually caused by minor JavaScript theme updates.
  > 
  > Our developer support team is happy to review your theme code and resolve this for you directly. Please let us know if we have permission to inspect and make these updates.

#### D. Playbook: Feature Re-Engagement Tour (Primary: Inactivity)
- **Action:** Share Feature Updates
- **Details:** Send a summary of new features and offer a tutorial to walk through new capabilities.
- **Priority:** Medium
- **Template:**
  > Subject: New updates for your Swym Dashboard on {{merchant_name}}
  > 
  > Hi {{merchant_name}} Team,
  > 
  > It's been a couple of weeks since your last login, so we wanted to share some exciting updates we just rolled out, including our new CSV Export tool and advanced segmentation filters.
  > 
  > Would you like a brief 5-minute walkthrough of how to leverage these to increase your shop's repeat customer sales?

#### E. Playbook: Executive Support Sync (Primary: Support Backlog)
- **Action:** Ticket Escalation
- **Details:** Escalate the open tickets to Tier-2 support and send a summary to the merchant reassurance update.
- **Priority:** Medium
- **Template:**
  > Subject: Update on your open Swym support request - {{merchant_name}}
  > 
  > Hi {{merchant_name}} Team,
  > 
  > I'm checking in on your active support tickets. I have escalated these requests to our Lead Support team to ensure they are addressed as a priority today.
  > 
  > I will follow up with you by the end of the day with a progress update. Thank you for your patience!

---

## 4. UI/UX Dashboard Concept

- **Dashboard View:** Shows key metrics (Total Churn MRR, Avg Churn Score, High Risk count) followed by a filterable list of all merchants.
- **Interactive Simulator:** A sidebar or collapsible drawer. Selecting a merchant opens the simulator. Slide parameters (e.g. increase days since login, check billing failure box) and watch the score, risk badge, recommendations, and custom outreach email templates change in real time.
- **Outreach Helper:** Click to copy pre-compiled outreach email templates.
