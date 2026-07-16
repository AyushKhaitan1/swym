// --- Swym ChurnIntel Core Application Logic ---

// 1. Initial Mock Dataset
const INITIAL_MERCHANTS = [
  {
    id: "mch_nordic",
    name: "Nordic Threads",
    domain: "nordicthreads.com",
    platform: "Shopify",
    plan: "Premium",
    joinedDate: "2025-01-15",
    mrr: 99,
    metrics: {
      appLoads30d: 340,
      wishlistAdds30d: 410,
      wishlistAddsPrev30d: 980, // -58% Drop (Usage Drop Triggered)
      apiErrors7d: 8,
      supportTicketsOpened30d: 1,
      supportTicketsUnresolved: 0,
      daysSinceLastLogin: 4,
      billingFailed: true // Billing Failure Triggered
    }
  },
  {
    id: "mch_alpine",
    name: "Alpine Gears",
    domain: "alpinegears.ca",
    platform: "BigCommerce",
    plan: "Enterprise",
    joinedDate: "2024-06-10",
    mrr: 499,
    metrics: {
      appLoads30d: 2100,
      wishlistAdds30d: 1450,
      wishlistAddsPrev30d: 3200, // -54% Drop (Usage Drop Triggered)
      apiErrors7d: 55, // Tech Friction Triggered
      supportTicketsOpened30d: 4,
      supportTicketsUnresolved: 1,
      daysSinceLastLogin: 3,
      billingFailed: false
    }
  },
  {
    id: "mch_saffron",
    name: "Saffron & Spice",
    domain: "saffronandspice.co.uk",
    platform: "Shopify",
    plan: "Professional",
    joinedDate: "2025-03-22",
    mrr: 49,
    metrics: {
      appLoads30d: 1200,
      wishlistAdds30d: 950,
      wishlistAddsPrev30d: 910, // Healthy Usage
      apiErrors7d: 2,
      supportTicketsOpened30d: 0,
      supportTicketsUnresolved: 0,
      daysSinceLastLogin: 2,
      billingFailed: false
    }
  },
  {
    id: "mch_retro",
    name: "Retro Vinyls",
    domain: "retro-vinyls.com",
    platform: "Shopify",
    plan: "Basic",
    joinedDate: "2025-05-01",
    mrr: 19,
    metrics: {
      appLoads30d: 180,
      wishlistAdds30d: 120,
      wishlistAddsPrev30d: 130, // Normal
      apiErrors7d: 1,
      supportTicketsOpened30d: 2,
      supportTicketsUnresolved: 0,
      daysSinceLastLogin: 22, // Inactive Triggered (>14 days)
      billingFailed: false
    }
  },
  {
    id: "mch_velvet",
    name: "Velvet & Oak",
    domain: "velvetandoak.com",
    platform: "Magento",
    plan: "Enterprise",
    joinedDate: "2023-11-15",
    mrr: 899,
    metrics: {
      appLoads30d: 5400,
      wishlistAdds30d: 3900,
      wishlistAddsPrev30d: 4100, // Healthy Usage
      apiErrors7d: 87, // High Tech Friction Triggered
      supportTicketsOpened30d: 5,
      supportTicketsUnresolved: 3, // Support Friction Triggered (>1 unresolved)
      daysSinceLastLogin: 8,
      billingFailed: false
    }
  },
  {
    id: "mch_sprout",
    name: "Urban Sprout",
    domain: "urbansprout.store",
    platform: "Shopify",
    plan: "Professional",
    joinedDate: "2025-02-18",
    mrr: 49,
    metrics: {
      appLoads30d: 650,
      wishlistAdds30d: 480,
      wishlistAddsPrev30d: 500, // Normal
      apiErrors7d: 15,
      supportTicketsOpened30d: 3,
      supportTicketsUnresolved: 2, // Support Friction Triggered
      daysSinceLastLogin: 5,
      billingFailed: false
    }
  },
  {
    id: "mch_lunar",
    name: "Lunar Skincare",
    domain: "lunarskincare.com",
    platform: "BigCommerce",
    plan: "Premium",
    joinedDate: "2024-09-05",
    mrr: 99,
    metrics: {
      appLoads30d: 1500,
      wishlistAdds30d: 1100,
      wishlistAddsPrev30d: 1050, // Healthy Usage
      apiErrors7d: 0,
      supportTicketsOpened30d: 0,
      supportTicketsUnresolved: 0,
      daysSinceLastLogin: 1,
      billingFailed: false
    }
  },
  {
    id: "mch_terracotta",
    name: "Terra Cotta Co.",
    domain: "terracottaco.shop",
    platform: "Custom",
    plan: "Enterprise",
    joinedDate: "2023-04-30",
    mrr: 1200,
    metrics: {
      appLoads30d: 9800,
      wishlistAdds30d: 3100,
      wishlistAddsPrev30d: 9400, // -67% Drop (Usage Drop Triggered)
      apiErrors7d: 124, // High Tech Friction Triggered
      supportTicketsOpened30d: 6,
      supportTicketsUnresolved: 0,
      daysSinceLastLogin: 19, // Inactive Triggered
      billingFailed: true // Billing Failure Triggered
    }
  },
  {
    id: "mch_cyberpunk",
    name: "Cyber Punk Wear",
    domain: "cyberpunkwear.jp",
    platform: "Shopify",
    plan: "Professional",
    joinedDate: "2024-12-01",
    mrr: 49,
    metrics: {
      appLoads30d: 800,
      wishlistAdds30d: 200,
      wishlistAddsPrev30d: 850, // -76% Drop (Usage Drop Triggered)
      apiErrors7d: 4,
      supportTicketsOpened30d: 1,
      supportTicketsUnresolved: 0,
      daysSinceLastLogin: 17, // Inactive Triggered
      billingFailed: false
    }
  },
  {
    id: "mch_aerobikes",
    name: "Aero Bikes",
    domain: "aerobikes.de",
    platform: "Magento",
    plan: "Premium",
    joinedDate: "2024-02-14",
    mrr: 199,
    metrics: {
      appLoads30d: 2900,
      wishlistAdds30d: 2100,
      wishlistAddsPrev30d: 2150, // Healthy
      apiErrors7d: 12,
      supportTicketsOpened30d: 1,
      supportTicketsUnresolved: 0,
      daysSinceLastLogin: 3,
      billingFailed: false
    }
  }
];

// 2. Global State
let merchants = [...INITIAL_MERCHANTS];
let selectedMerchantId = null;
let searchQuery = "";
let riskFilter = "ALL";
let platformFilter = "ALL";
let planFilter = "ALL";

// 3. Email Template Compiler Helper
function compileEmailTemplate(template, merchant) {
  return template
    .replace(/{{merchant_name}}/g, merchant.name)
    .replace(/{{domain}}/g, merchant.domain);
}

// 4. Churn Engine Core Rules Calculation
function calculateChurnMetrics(merchant) {
  let score = 0;
  const factors = [];
  const activeTriggers = []; // Tracking triggers to choose primary action

  const {
    billingFailed,
    wishlistAdds30d,
    wishlistAddsPrev30d,
    daysSinceLastLogin,
    apiErrors7d,
    supportTicketsUnresolved
  } = merchant.metrics;

  // Signal 1: Billing Failure (Weight: 40)
  if (billingFailed) {
    score += 40;
    factors.push({ text: "Subscription billing failed", weight: 40, type: 'high' });
    activeTriggers.push({ name: 'billing', weight: 40 });
  }

  // Signal 2: Core Usage Drop (Weight: 30)
  if (wishlistAddsPrev30d > 0) {
    const ratio = wishlistAdds30d / wishlistAddsPrev30d;
    if (ratio < 0.70) {
      const percentageDrop = Math.round((1 - ratio) * 100);
      score += 30;
      factors.push({
        text: `${percentageDrop}% month-over-month drop in wishlist saves`,
        weight: 30,
        type: 'high'
      });
      activeTriggers.push({ name: 'usage_drop', weight: 30 });
    }
  }

  // Signal 3: Dashboard Inactivity (Weight: 20)
  if (daysSinceLastLogin > 14) {
    score += 20;
    factors.push({
      text: `Inactive on Swym Dashboard for ${daysSinceLastLogin} days`,
      weight: 20,
      type: 'medium'
    });
    activeTriggers.push({ name: 'inactivity', weight: 20 });
  }

  // Signal 4: Technical Friction (Weight: 20)
  if (apiErrors7d > 20) {
    score += 20;
    factors.push({
      text: `High API errors (${apiErrors7d}) in the last 7 days`,
      weight: 20,
      type: 'medium'
    });
    activeTriggers.push({ name: 'api_error', weight: 20 });
  }

  // Signal 5: Support Friction (Weight: 10)
  if (supportTicketsUnresolved > 1) {
    score += 10;
    factors.push({
      text: `${supportTicketsUnresolved} outstanding unresolved support tickets`,
      weight: 10,
      type: 'low'
    });
    activeTriggers.push({ name: 'support', weight: 10 });
  }

  // Cap score at 100
  score = Math.min(score, 100);

  // Determine Risk Level
  let riskLevel = 'Low';
  if (score >= 60 || (billingFailed && score >= 40)) {
    riskLevel = 'High';
  } else if (score >= 30) {
    riskLevel = 'Medium';
  }

  // Select primary trigger for playbook actions (highest weight active trigger)
  let primaryTrigger = 'none';
  if (activeTriggers.length > 0) {
    activeTriggers.sort((a, b) => b.weight - a.weight);
    primaryTrigger = activeTriggers[0].name;
  }

  // Next-step Playbooks & Actions
  let action = {
    action: "Nurture Plan & Feature Upsell",
    details: "Merchant is healthy. Share case studies or propose upgrading to a premium tier based on usage levels.",
    priority: "Low",
    emailTemplate: `Subject: Quick feature tip for {{merchant_name}}

Hi {{merchant_name}} Team,

I'm checking in to congratulate you on your wishlist performance this month.

Since your integrations are running smoothly and wishlist saves are stable, we'd love to share our new automated cart-abandonment trigger features with you. This can help convert up to 15% of wishlist saves into sales.

Are you open to a brief walkthrough next Tuesday?`
  };

  if (primaryTrigger === 'billing') {
    action = {
      action: "Urgent Billing Update Outreach",
      details: "Contact billing contacts to update card details. Suggest offering a 3-day grace period to prevent store wishlist widgets from going offline.",
      priority: "High",
      emailTemplate: `Subject: Urgent: Problem with your Swym Subscription billing for {{merchant_name}}

Hi {{merchant_name}} Team,

We noticed that the recent billing cycle for your Swym application failed to process.

To ensure that your shoppers do not lose access to their wishlists, could you please review and update your payment method?

You can update details directly here: https://swym.it/dashboard/billing

Please let us know if you need any help resolving this!`
    };
  } else if (primaryTrigger === 'usage_drop') {
    action = {
      action: "Optimization Audit Sync",
      details: "Audit widget design, button visibility, and page placements. Suggest placing wishlist widgets closer to the primary 'Add to Cart' button.",
      priority: "High",
      emailTemplate: `Subject: Quick tip to boost wishlist engagement on {{merchant_name}}

Hi {{merchant_name}} Team,

Looking at your Swym analytics, we noticed a drop in wishlist saves over the last few weeks. Often, simple layout tweaks (like placing the wishlist icon closer to the 'Add to Cart' button) can yield a 2x increase in saves.

Would you be open to a quick 10-minute audit where we review your current setup and share what's working best for similar brands?

Book a time here: https://calendly.com/swym-csm`
    };
  } else if (primaryTrigger === 'inactivity') {
    action = {
      action: "CSM Product Feature Digest",
      details: "Send a curated summary of newly launched dashboard widgets, report tools, and analytics filtering options.",
      priority: "Medium",
      emailTemplate: `Subject: New updates for your Swym Dashboard on {{merchant_name}}

Hi {{merchant_name}} Team,

It's been a couple of weeks since your last login, so we wanted to share some exciting updates we just rolled out, including our new CSV Export tool and advanced segmentation filters.

Would you like a brief 5-minute walkthrough of how to leverage these to increase your shop's repeat customer sales?`
    };
  } else if (primaryTrigger === 'api_error') {
    action = {
      action: "Technical Dev Support Outreach",
      details: "File a ticket to the integration team to verify theme conflicts, look for JavaScript errors in console, and send developer suggestions.",
      priority: "Medium",
      emailTemplate: `Subject: Technical check-in: Wishlist errors detected on {{merchant_name}}

Hi {{merchant_name}} Team,

Our automated monitoring detected a spike in API errors on your store's wishlist widget. These errors are usually caused by minor JavaScript theme updates.

Our developer support team is happy to review your theme code and resolve this for you directly. Please let us know if we have permission to inspect and make these updates.`
    };
  } else if (primaryTrigger === 'support') {
    action = {
      action: "CSM Support Ticket Escalation",
      details: "Escalate the active unresolved support tickets directly to the Lead Support Engineer. Send a reassuring status update to the merchant.",
      priority: "Medium",
      emailTemplate: `Subject: Update on your open Swym support request - {{merchant_name}}

Hi {{merchant_name}} Team,

I'm checking in on your active support tickets. I have escalated these requests to our Lead Support team to ensure they are addressed as a priority today.

I will follow up with you by the end of the day with a progress update. Thank you for your patience!`
    };
  }

  // Add calculated fields to a copied merchant record to keep functions pure
  return {
    ...merchant,
    churnScore: score,
    riskLevel: riskLevel,
    churnFactors: factors,
    recommendedAction: {
      ...action,
      emailTemplate: compileEmailTemplate(action.emailTemplate, merchant)
    }
  };
}

// 5. Calculate Churn details for all records in current state
function getEnrichedMerchants() {
  return merchants.map(m => calculateChurnMetrics(m));
}

// --- UI Rendering Functions ---

// Render Executive Summaries (KPIs)
function renderKPIs() {
  const enriched = getEnrichedMerchants();
  const totalCount = enriched.length;
  
  // High & Medium Risk combined are "At Risk"
  const atRisk = enriched.filter(m => m.riskLevel !== 'Low');
  const highRiskCount = enriched.filter(m => m.riskLevel === 'High').length;
  const mediumRiskCount = enriched.filter(m => m.riskLevel === 'Medium').length;
  
  // Total MRR at Risk
  const mrrAtRisk = atRisk.reduce((sum, m) => sum + m.mrr, 0);
  
  // Average Churn Score
  const avgScore = totalCount > 0 
    ? Math.round(enriched.reduce((sum, m) => sum + m.churnScore, 0) / totalCount)
    : 0;

  // Update DOM elements
  document.getElementById('kpi-total-merchants').textContent = totalCount;
  
  const mrrEl = document.getElementById('kpi-mrr-risk');
  mrrEl.textContent = `$${mrrAtRisk.toLocaleString()}`;
  
  const riskCountEl = document.getElementById('kpi-at-risk-count');
  riskCountEl.textContent = atRisk.length;
  document.getElementById('kpi-risk-breakdown').textContent = `${highRiskCount} High · ${mediumRiskCount} Medium`;
  
  const avgScoreEl = document.getElementById('kpi-avg-score');
  avgScoreEl.textContent = `${avgScore}/100`;
  
  // Dynamic average indicator color
  const avgCard = avgScoreEl.closest('.kpi-card');
  avgCard.className = 'kpi-card glass';
  if (avgScore >= 50) {
    avgCard.classList.add('kpi-danger');
  } else if (avgScore >= 25) {
    avgCard.classList.add('kpi-warning');
  } else {
    avgCard.classList.add('kpi-success');
  }
}

// Render Merchant Table List
function renderTable() {
  const enriched = getEnrichedMerchants();
  const tbody = document.getElementById('merchant-table-body');
  tbody.innerHTML = '';

  // Apply filters
  const filtered = enriched.filter(m => {
    // Search filter
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.domain.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Risk filter
    const matchesRisk = riskFilter === 'ALL' || m.riskLevel.toUpperCase() === riskFilter;
    
    // Platform filter
    const matchesPlatform = platformFilter === 'ALL' || m.platform.toUpperCase() === platformFilter;
    
    // Plan filter
    const matchesPlan = planFilter === 'ALL' || m.plan.toUpperCase() === planFilter.toUpperCase();

    return matchesSearch && matchesRisk && matchesPlatform && matchesPlan;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-muted);">
          No merchants found matching the filters.
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(m => {
    const tr = document.createElement('tr');
    if (m.id === selectedMerchantId) {
      tr.className = 'selected-row';
    }

    // Risk badge class
    let badgeClass = 'badge-risk-low';
    let scoreClass = 'score-low';
    if (m.riskLevel === 'High') {
      badgeClass = 'badge-risk-high';
      scoreClass = 'score-high';
    } else if (m.riskLevel === 'Medium') {
      badgeClass = 'badge-risk-medium';
      scoreClass = 'score-medium';
    }

    tr.innerHTML = `
      <td>
        <div style="font-weight: 600; color: var(--text-primary);">${m.name}</div>
        <div style="font-size: 0.8rem; color: var(--text-secondary);">${m.domain}</div>
      </td>
      <td>
        <span class="badge badge-outline">${m.platform}</span>
        <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">${m.plan} Plan</div>
      </td>
      <td>
        <div class="score-indicator ${scoreClass}">${m.churnScore}</div>
      </td>
      <td>
        <span class="badge ${badgeClass}">${m.riskLevel} Risk</span>
      </td>
      <td>
        <div style="font-weight: 600;">$${m.mrr}</div>
      </td>
      <td style="font-size: 0.85rem; color: var(--text-secondary); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
        ${m.recommendedAction.action}
      </td>
    `;

    tr.addEventListener('click', () => {
      selectMerchant(m.id);
    });

    tbody.appendChild(tr);
  });
}

// Select a Merchant
function selectMerchant(id) {
  selectedMerchantId = id;
  
  // Highlight row in UI immediately without full re-render for performance
  const rows = document.querySelectorAll('#merchant-table-body tr');
  const enriched = getEnrichedMerchants();
  const merchantIndex = enriched.findIndex(m => m.id === id);
  
  if (merchantIndex !== -1) {
    renderTable(); // Simple re-render keeps classes synced
    renderDetailPanel(enriched[merchantIndex]);
  }
}

// Render Detail Drawer & Simulator Panel
function renderDetailPanel(merchant) {
  const panel = document.getElementById('detail-panel-container');
  
  if (!merchant) {
    panel.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📊</div>
        <h3>No Merchant Selected</h3>
        <p style="font-size: 0.9rem; margin-top: 0.5rem;">Select a merchant from the directory to analyze telemetry, run simulation plays, and trigger outreach playbooks.</p>
      </div>
    `;
    return;
  }

  const {
    billingFailed,
    wishlistAdds30d,
    wishlistAddsPrev30d,
    daysSinceLastLogin,
    apiErrors7d,
    supportTicketsUnresolved,
    appLoads30d
  } = merchant.metrics;

  // Calculate radial dashoffset
  // Radial circumference is 2 * PI * r (r=36) = 226.19
  const scorePercent = merchant.churnScore / 100;
  const dashOffset = 226.19 - (226.19 * scorePercent);

  // Radial color class
  let radialClass = 'radial-low';
  let badgeClass = 'badge-risk-low';
  if (merchant.riskLevel === 'High') {
    radialClass = 'radial-high';
    badgeClass = 'badge-risk-high';
  } else if (merchant.riskLevel === 'Medium') {
    radialClass = 'radial-medium';
    badgeClass = 'badge-risk-medium';
  }

  // Calculate usage drop percentage
  let usageChangeText = "No data";
  let usageTrendClass = "positive";
  if (wishlistAddsPrev30d > 0) {
    const ratio = wishlistAdds30d / wishlistAddsPrev30d;
    const diff = Math.round((ratio - 1) * 100);
    if (diff < 0) {
      usageChangeText = `${diff}% drop MoM`;
      usageTrendClass = "negative";
    } else {
      usageChangeText = `+${diff}% growth MoM`;
      usageTrendClass = "positive";
    }
  }

  // Build factors HTML
  let factorsHtml = '';
  if (merchant.churnFactors.length === 0) {
    factorsHtml = `
      <div style="font-size: 0.85rem; color: var(--risk-low); padding: 0.5rem; background: rgba(16, 185, 129, 0.05); border-left: 3px solid var(--risk-low); border-radius: 4px;">
        ✅ No negative risk factors active. Account is stable.
      </div>
    `;
  } else {
    merchant.churnFactors.forEach(f => {
      let factorClass = 'factor-low';
      if (f.weight === 40 || f.weight === 30) {
        factorClass = 'factor-high';
      } else if (f.weight === 20) {
        factorClass = 'factor-medium';
      }
      factorsHtml += `
        <div class="factor-item ${factorClass}">
          <span>⚠️</span>
          <div>
            <strong>${f.text}</strong>
          </div>
        </div>
      `;
    });
  }

  // Check if simulated has altered from initial data to show reset
  const initial = INITIAL_MERCHANTS.find(m => m.id === merchant.id);
  const isModified = JSON.stringify(merchant.metrics) !== JSON.stringify(initial.metrics);

  // Action priority badge
  let actionPriorityClass = 'badge-risk-low';
  if (merchant.recommendedAction.priority === 'High') {
    actionPriorityClass = 'badge-risk-high';
  } else if (merchant.recommendedAction.priority === 'Medium') {
    actionPriorityClass = 'badge-risk-medium';
  }

  panel.innerHTML = `
    <div class="glass">
      <div class="drawer-header">
        <div class="drawer-title">
          <h2>${merchant.name}</h2>
          <p>${merchant.domain} · ${merchant.platform}</p>
        </div>
        <span class="badge badge-outline">${merchant.plan} Plan</span>
      </div>

      <div class="drawer-body">
        <!-- Churn Score Breakdown -->
        <div class="risk-breakdown-card">
          <div class="score-radial">
            <svg>
              <circle class="score-radial-bg" cx="40" cy="40" r="36" />
              <circle class="score-radial-value ${radialClass}" cx="40" cy="40" r="36" 
                      style="stroke-dashoffset: ${dashOffset};" />
            </svg>
            <div class="score-number">${merchant.churnScore}</div>
          </div>
          <div class="risk-summary">
            <h3 style="color: var(--text-primary);">${merchant.riskLevel} Churn Risk</h3>
            <p style="font-size: 0.85rem; color: var(--text-secondary);">MRR at Risk: <strong>$${merchant.mrr}</strong></p>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">Joined ${new Date(merchant.joinedDate).toLocaleDateString()}</p>
          </div>
        </div>

        <!-- Telemetry Metrics Grid -->
        <div>
          <h4 style="font-size: 0.9rem; font-weight: 600; margin-bottom: 0.75rem; color: var(--text-primary);">Account Metrics (Last 30 Days)</h4>
          <div class="metric-row">
            <span class="metric-name">App/Widget Loads</span>
            <span class="metric-val">${appLoads30d.toLocaleString()}</span>
          </div>
          <div class="metric-row">
            <span class="metric-name">Wishlist Saves (This Month)</span>
            <span class="metric-val">${wishlistAdds30d.toLocaleString()}</span>
          </div>
          <div class="metric-row">
            <span class="metric-name">Wishlist Saves (Prev Month)</span>
            <span class="metric-val">${wishlistAddsPrev30d.toLocaleString()} (${usageChangeText})</span>
          </div>
          <div class="metric-row">
            <span class="metric-name">API Errors (Last 7 Days)</span>
            <span class="metric-val" style="color: ${apiErrors7d > 20 ? 'var(--risk-high)' : 'inherit'};">${apiErrors7d}</span>
          </div>
          <div class="metric-row">
            <span class="metric-name">Days Since Last Login</span>
            <span class="metric-val" style="color: ${daysSinceLastLogin > 14 ? 'var(--risk-medium)' : 'inherit'};">${daysSinceLastLogin} days</span>
          </div>
          <div class="metric-row">
            <span class="metric-name">Active Unresolved Tickets</span>
            <span class="metric-val" style="color: ${supportTicketsUnresolved > 1 ? 'var(--risk-medium)' : 'inherit'};">${supportTicketsUnresolved}</span>
          </div>
          <div class="metric-row">
            <span class="metric-name">Billing Status</span>
            <span class="metric-val" style="color: ${billingFailed ? 'var(--risk-high)' : 'var(--risk-low)'};">${billingFailed ? '⚠️ Credit Card Failed' : '✅ Active Paid'}</span>
          </div>
        </div>

        <!-- Churn Risk Factors -->
        <div>
          <h4 style="font-size: 0.9rem; font-weight: 600; margin-bottom: 0.5rem; color: var(--text-primary);">Risk Factors Identified</h4>
          <div class="factors-list">
            ${factorsHtml}
          </div>
        </div>

        <!-- Action Playbook -->
        <div class="action-box">
          <div class="action-header">
            <span class="action-title">🎯 Recommended Outreach Playbook</span>
            <span class="badge ${actionPriorityClass}">${merchant.recommendedAction.priority} Priority</span>
          </div>
          <div class="action-details">
            <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem;">${merchant.recommendedAction.action}</div>
            <div>${merchant.recommendedAction.details}</div>
          </div>
          <div class="template-section">
            <div class="template-header">
              <span class="template-label">Pre-populated outreach template</span>
              <button class="copy-btn" id="copy-email-btn">
                <span>📋</span> <span id="copy-btn-text">Copy Email</span>
              </button>
            </div>
            <div class="template-body" id="outreach-email-body">${merchant.recommendedAction.emailTemplate}</div>
          </div>
        </div>

        <!-- Live Simulation Playground -->
        <div class="simulator-section">
          <div class="sim-header">
            <div class="sim-title">
              <span>🎛️ Live Parameter Simulator</span>
              <span class="sim-badge">Test Algorithm</span>
            </div>
            ${isModified ? `<button class="copy-btn" id="reset-sim-btn">🔄 Reset</button>` : ''}
          </div>
          <p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 1.25rem; line-height: 1.4;">
            Alter this merchant's metrics live to see the dynamic scoring engine recalculate the Churn Score, identify Risk Factors, switch Playbooks, and update the email copy instantly.
          </p>
          
          <div class="sim-grid">
            <!-- Billing Failure Switch -->
            <div class="toggle-wrapper">
              <span style="font-size: 0.85rem; font-weight: 600; color: var(--text-primary);">Billing Failure Status</span>
              <label class="switch">
                <input type="checkbox" id="sim-billing-failed" ${billingFailed ? 'checked' : ''}>
                <span class="slider-toggle"></span>
              </label>
            </div>

            <!-- Wishlist saves Month-over-Month slider -->
            <div class="sim-group">
              <div class="sim-label-row">
                <span class="sim-label-name">Wishlist Saves (This Month)</span>
                <span class="sim-label-val" id="sim-val-wishlist">${wishlistAdds30d}</span>
              </div>
              <input type="range" id="sim-range-wishlist" min="0" max="${wishlistAddsPrev30d * 1.5}" value="${wishlistAdds30d}">
              <div style="display:flex; justify-content:space-between; font-size:0.7rem; color:var(--text-muted);">
                <span>0 saves</span>
                <span>Prev Month: ${wishlistAddsPrev30d} saves</span>
                <span>Max: ${Math.round(wishlistAddsPrev30d * 1.5)}</span>
              </div>
            </div>

            <!-- Inactivity Slider -->
            <div class="sim-group">
              <div class="sim-label-row">
                <span class="sim-label-name">Days Since Last Login</span>
                <span class="sim-label-val" id="sim-val-login">${daysSinceLastLogin} days</span>
              </div>
              <input type="range" id="sim-range-login" min="0" max="60" value="${daysSinceLastLogin}">
            </div>

            <!-- API Errors Slider -->
            <div class="sim-group">
              <div class="sim-label-row">
                <span class="sim-label-name">API Errors (7 Days)</span>
                <span class="sim-label-val" id="sim-val-errors">${apiErrors7d}</span>
              </div>
              <input type="range" id="sim-range-errors" min="0" max="200" value="${apiErrors7d}">
            </div>

            <!-- Unresolved support tickets slider -->
            <div class="sim-group">
              <div class="sim-label-row">
                <span class="sim-label-name">Unresolved Tickets</span>
                <span class="sim-label-val" id="sim-val-tickets">${supportTicketsUnresolved}</span>
              </div>
              <input type="range" id="sim-range-tickets" min="0" max="10" value="${supportTicketsUnresolved}">
            </div>

          </div>
        </div>

        <div class="action-controls">
          <button class="btn btn-primary" id="log-outreach-btn">Log Outreach Action</button>
          <button class="btn btn-secondary" id="snooze-alert-btn">Snooze Alert</button>
        </div>
      </div>
    </div>
  `;

  // Attach Detail panel specific event listeners
  setupDetailListeners(merchant);
}

// 6. Setup Detail Drawer & Simulator Listeners
function setupDetailListeners(merchant) {
  // Copy Email Copy Template
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const emailBody = document.getElementById('outreach-email-body').textContent;
      navigator.clipboard.writeText(emailBody).then(() => {
        copyBtn.classList.add('copied');
        document.getElementById('copy-btn-text').textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          document.getElementById('copy-btn-text').textContent = 'Copy Email';
        }, 2000);
      });
    });
  }

  // Reset Simulation Inputs
  const resetBtn = document.getElementById('reset-sim-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      // Find initial configuration
      const initial = INITIAL_MERCHANTS.find(m => m.id === merchant.id);
      if (initial) {
        // Deep copy metrics back
        const idx = merchants.findIndex(m => m.id === merchant.id);
        merchants[idx].metrics = { ...initial.metrics };
        
        // Refresh views
        updateStateAndViews();
      }
    });
  }

  // Action loggers
  const logBtn = document.getElementById('log-outreach-btn');
  if (logBtn) {
    logBtn.addEventListener('click', () => {
      alert(`Success: CSM Outreach logged for ${merchant.name}. Recommended Action Playbook: "${merchant.recommendedAction.action}" marked as initiated.`);
    });
  }

  const snoozeBtn = document.getElementById('snooze-alert-btn');
  if (snoozeBtn) {
    snoozeBtn.addEventListener('click', () => {
      alert(`Alert for ${merchant.name} snoozed for 7 days. Risk alerts will be suppressed temporarily.`);
    });
  }

  // Slider controls hookup
  const billCheck = document.getElementById('sim-billing-failed');
  const wishlistSlider = document.getElementById('sim-range-wishlist');
  const loginSlider = document.getElementById('sim-range-login');
  const errorSlider = document.getElementById('sim-range-errors');
  const ticketSlider = document.getElementById('sim-range-tickets');

  const merchantIdx = merchants.findIndex(m => m.id === merchant.id);

  if (billCheck) {
    billCheck.addEventListener('change', (e) => {
      merchants[merchantIdx].metrics.billingFailed = e.target.checked;
      updateStateAndViews();
    });
  }

  if (wishlistSlider) {
    wishlistSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      document.getElementById('sim-val-wishlist').textContent = val;
      merchants[merchantIdx].metrics.wishlistAdds30d = val;
      updateStateAndViews();
    });
  }

  if (loginSlider) {
    loginSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      document.getElementById('sim-val-login').textContent = `${val} days`;
      merchants[merchantIdx].metrics.daysSinceLastLogin = val;
      updateStateAndViews();
    });
  }

  if (errorSlider) {
    errorSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      document.getElementById('sim-val-errors').textContent = val;
      merchants[merchantIdx].metrics.apiErrors7d = val;
      updateStateAndViews();
    });
  }

  if (ticketSlider) {
    ticketSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      document.getElementById('sim-val-tickets').textContent = val;
      merchants[merchantIdx].metrics.supportTicketsUnresolved = val;
      updateStateAndViews();
    });
  }
}

// Helper to keep views in sync after any telemetry updates
function updateStateAndViews() {
  renderKPIs();
  renderTable();
  
  // Refresh the detail panel for the currently selected merchant
  if (selectedMerchantId) {
    const enriched = getEnrichedMerchants();
    const current = enriched.find(m => m.id === selectedMerchantId);
    if (current) {
      renderDetailPanel(current);
    }
  }
}

// 7. Global Filters setup
function setupFilters() {
  // Search bar input
  const searchInput = document.getElementById('search-bar');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderTable();
    });
  }

  // Risk filter selector
  const riskSelect = document.getElementById('filter-risk');
  if (riskSelect) {
    riskSelect.addEventListener('change', (e) => {
      riskFilter = e.target.value.toUpperCase();
      renderTable();
    });
  }

  // Platform Filter selector
  const platformSelect = document.getElementById('filter-platform');
  if (platformSelect) {
    platformSelect.addEventListener('change', (e) => {
      platformFilter = e.target.value.toUpperCase();
      renderTable();
    });
  }

  // Subscription Plan selector
  const planSelect = document.getElementById('filter-plan');
  if (planSelect) {
    planSelect.addEventListener('change', (e) => {
      planFilter = e.target.value.toUpperCase();
      renderTable();
    });
  }

  // Light/Dark Theme Switcher
  const themeSwitch = document.getElementById('theme-toggle');
  if (themeSwitch) {
    themeSwitch.addEventListener('click', () => {
      const currentTheme = document.body.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.body.setAttribute('data-theme', newTheme);
    });
  }
}

// 8. Initialization
window.addEventListener('DOMContentLoaded', () => {
  // Setup global event listeners
  setupFilters();
  
  // Set default selection to first merchant in list
  selectedMerchantId = merchants[0].id;
  
  // Complete initial render
  updateStateAndViews();
});
