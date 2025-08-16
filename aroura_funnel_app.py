import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import numpy as np

st.set_page_config(page_title="Aurora Funnel Lab", layout="wide")

st.title("🚀 Aurora Funnel Lab — Interactive Dashboard")

st.markdown("""
**Transform your licensing business with data-driven funnel modeling.**  
Use the controls to model leads → pilots → licenses → upsells → enterprise revenue streams.
All visuals use matplotlib for consistent, professional output.
""")

# -------- Sidebar Controls --------
st.sidebar.header("🎛️ Funnel Inputs")

st.sidebar.subheader("Lead Generation")
leads_per_month = st.sidebar.number_input("Leads per Month", min_value=0, value=100, step=10, help="Monthly lead volume from marketing efforts")

st.sidebar.subheader("Conversion Rates")
lead_to_pilot = st.sidebar.slider("Lead → Pilot Conversion", 0.0, 1.0, 0.25, 0.01, help="Percentage of leads that become pilot customers")
pilot_to_license = st.sidebar.slider("Pilot → License Conversion", 0.0, 1.0, 0.50, 0.01, help="Percentage of pilots that upgrade to full license")
license_to_upsell = st.sidebar.slider("License → Upsell Conversion", 0.0, 1.0, 0.25, 0.01, help="Percentage of license holders that purchase upsells")

st.sidebar.subheader("Pricing Structure")
pilot_price = st.sidebar.number_input("Pilot Price (avg)", min_value=0, value=10000, step=1000, help="Average pilot license price")
license_price = st.sidebar.number_input("License Price", min_value=0, value=30000, step=1000, help="Full license price")
upsell_price = st.sidebar.number_input("Upsell Price (avg)", min_value=0, value=75000, step=5000, help="Average upsell package price")

st.sidebar.subheader("Enterprise Deals")
enterprise_deals = st.sidebar.number_input("Enterprise Deals per Year", min_value=0, value=2, step=1, help="Number of enterprise deals closed annually")
enterprise_value = st.sidebar.number_input("Enterprise Deal Value", min_value=0, value=200000, step=10000, help="Average enterprise deal value")

# -------- Core Computation --------
@st.cache_data
def monthly_projection(leads_per_month, lead_to_pilot, pilot_price,
                       pilot_to_license, license_price,
                       license_to_upsell, upsell_price,
                       enterprise_deals, enterprise_value):
    rows = []
    cumulative = 0
    enterprise_drop_months = []
    
    if enterprise_deals > 0:
        spacing = max(1, 12 // enterprise_deals)
        enterprise_drop_months = list(range(spacing, 13, spacing))[:enterprise_deals]

    for m in range(1, 13):
        leads = leads_per_month
        pilots = int(leads * lead_to_pilot)
        pilot_rev = pilots * pilot_price

        licenses = int(pilots * pilot_to_license)
        license_rev = licenses * license_price

        upsells = int(licenses * license_to_upsell)
        upsell_rev = upsells * upsell_price

        enterprise_rev = enterprise_value if m in enterprise_drop_months else 0

        total = pilot_rev + license_rev + upsell_rev + enterprise_rev
        cumulative += total

        rows.append([m, leads, pilots, pilot_rev, licenses, license_rev, upsells, upsell_rev, enterprise_rev, total, cumulative])

    df = pd.DataFrame(rows, columns=[
        "Month","Leads","Pilots","Pilot Rev","Licenses","License Rev","Upsells","Upsell Rev","Enterprise Rev","Total Rev","Cumulative Rev"
    ])
    return df

df = monthly_projection(leads_per_month, lead_to_pilot, pilot_price,
                        pilot_to_license, license_price,
                        license_to_upsell, upsell_price,
                        enterprise_deals, enterprise_value)

# -------- KPI Row --------
st.subheader("📊 Key Performance Indicators")
col1, col2, col3, col4 = st.columns(4)

with col1:
    st.metric(
        "Yearly Pilots", 
        int(df["Pilots"].sum()),
        delta=f"{int(df['Pilot Rev'].sum()):,} revenue"
    )

with col2:
    st.metric(
        "Yearly Licenses", 
        int(df["Licenses"].sum()),
        delta=f"{int(df['License Rev'].sum()):,} revenue"
    )

with col3:
    st.metric(
        "Yearly Upsells", 
        int(df["Upsells"].sum()),
        delta=f"{int(df['Upsell Rev'].sum()):,} revenue"
    )

with col4:
    st.metric(
        "Total Revenue (Year)", 
        f"${int(df['Total Rev'].sum()):,}",
        delta=f"{int(df['Total Rev'].sum() / 12):,} monthly avg"
    )

# -------- Revenue Chart (Monthly) --------
st.subheader("📈 Monthly Revenue Breakdown")
fig1, ax1 = plt.subplots(figsize=(12, 6))

# Create stacked area chart for better visualization
months = df["Month"]
pilot_rev = df["Pilot Rev"]
license_rev = df["License Rev"]
upsell_rev = df["Upsell Rev"]
enterprise_rev = df["Enterprise Rev"]

ax1.fill_between(months, 0, pilot_rev, alpha=0.7, label="Pilot Revenue", color='#3B82F6')
ax1.fill_between(months, pilot_rev, pilot_rev + license_rev, alpha=0.7, label="License Revenue", color='#10B981')
ax1.fill_between(months, pilot_rev + license_rev, pilot_rev + license_rev + upsell_rev, alpha=0.7, label="Upsell Revenue", color='#F59E0B')
ax1.fill_between(months, pilot_rev + license_rev + upsell_rev, pilot_rev + license_rev + upsell_rev + enterprise_rev, alpha=0.7, label="Enterprise Revenue", color='#EF4444')

ax1.set_xlabel("Month")
ax1.set_ylabel("Revenue ($)")
ax1.set_title("Monthly Revenue by Stream")
ax1.legend()
ax1.grid(True, alpha=0.3)
st.pyplot(fig1)

# -------- Cumulative Revenue Chart --------
st.subheader("💰 Cumulative Revenue Growth")
fig2, ax2 = plt.subplots(figsize=(12, 6))

ax2.plot(df["Month"], df["Cumulative Rev"], linewidth=3, color='#8B5CF6', marker='o', markersize=6)
ax2.fill_between(df["Month"], df["Cumulative Rev"], alpha=0.3, color='#8B5CF6')

# Add milestone markers
for i, (month, rev) in enumerate(zip(df["Month"], df["Cumulative Rev"])):
    if i % 3 == 0 or i == len(df) - 1:  # Every 3 months and last month
        ax2.annotate(f'${rev:,.0f}', (month, rev), 
                     xytext=(0, 10), textcoords='offset points',
                     ha='center', fontsize=9, fontweight='bold')

ax2.set_xlabel("Month")
ax2.set_ylabel("Cumulative Revenue ($)")
ax2.set_title("Revenue Growth Over Time")
ax2.grid(True, alpha=0.3)
st.pyplot(fig2)

# -------- Value Ladder Snapshot (90 days) --------
st.subheader("🪜 90-Day Value Ladder Snapshot")
st.markdown("Revenue contribution breakdown for the first quarter based on current funnel settings.")

stages = [
    "Free / Lead Magnets",
    "Pilot License ($5K–$15K)",
    "Full License ($30K)",
    "Premium Upsells ($50K–$150K)",
    "Enterprise / Lifetime ($250K+)"
]

# Calculate 90-day sums from the first 3 months
df_90 = df[df["Month"] <= 3]
ladder_values = [
    0,
    int(df_90["Pilot Rev"].sum()),
    int(df_90["License Rev"].sum()),
    int(df_90["Upsell Rev"].sum()),
    int(df_90["Enterprise Rev"].sum())
]

fig3, ax3 = plt.subplots(figsize=(10, 6))
colors = ['#6B7280', '#3B82F6', '#10B981', '#F59E0B', '#EF4444']
bars = ax3.barh(stages, ladder_values, color=colors, alpha=0.8)

# Add value labels on bars
for i, (bar, value) in enumerate(zip(bars, ladder_values)):
    if value > 0:
        ax3.text(value + max(ladder_values) * 0.02, bar.get_y() + bar.get_height()/2, 
                 f"${value:,}", va='center', fontweight='bold', fontsize=11)

ax3.set_xlabel("Revenue ($)")
ax3.set_title("90-Day Revenue by Value Tier")
ax3.invert_yaxis()
ax3.grid(True, alpha=0.3, axis='x')
st.pyplot(fig3)

# -------- Funnel Visualization --------
st.subheader("🔄 Funnel Flow Visualization")
st.markdown("Visual representation of your conversion funnel and revenue potential.")

fig4, ax4 = plt.subplots(figsize=(10, 8))

# Calculate funnel metrics
total_leads = leads_per_month * 12
total_pilots = int(total_leads * lead_to_pilot)
total_licenses = int(total_pilots * pilot_to_license)
total_upsells = int(total_licenses * license_to_upsell)
total_enterprise = enterprise_deals

# Create funnel
funnel_widths = [total_leads, total_pilots, total_licenses, total_upsells, total_enterprise]
funnel_labels = ['Leads', 'Pilots', 'Licenses', 'Upsells', 'Enterprise']
funnel_colors = ['#6B7280', '#3B82F6', '#10B981', '#F59E0B', '#EF4444']

# Normalize widths for visualization
max_width = max(funnel_widths)
normalized_widths = [w/max_width for w in funnel_widths]

# Draw funnel
for i, (width, label, color) in enumerate(zip(normalized_widths, funnel_labels, funnel_colors)):
    y_pos = 8 - i * 1.5
    rect = plt.Rectangle((0.5 - width/2, y_pos - 0.3), width, 0.6, 
                        facecolor=color, alpha=0.7, edgecolor='black', linewidth=1)
    ax4.add_patch(rect)
    
    # Add labels
    ax4.text(0.5, y_pos, f"{label}\n({funnel_widths[i]:,})", 
             ha='center', va='center', fontweight='bold', fontsize=10)
    
    # Add conversion rates
    if i < len(funnel_widths) - 1:
        rate = (funnel_widths[i+1] / funnel_widths[i]) * 100 if funnel_widths[i] > 0 else 0
        ax4.text(0.5, y_pos - 0.8, f"{rate:.1f}%", 
                ha='center', va='center', fontsize=9, color='#374151')

ax4.set_xlim(0, 1)
ax4.set_ylim(0, 9)
ax4.set_title("Annual Funnel Flow & Conversion Rates", fontsize=14, fontweight='bold')
ax4.axis('off')
st.pyplot(fig4)

# -------- Data Table --------
st.subheader("📋 Detailed Month-by-Month Data")
st.markdown("Complete breakdown of all metrics by month.")

# Format the dataframe for better display
display_df = df.copy()
display_df['Month'] = display_df['Month'].astype(str)
for col in ['Pilot Rev', 'License Rev', 'Upsell Rev', 'Enterprise Rev', 'Total Rev', 'Cumulative Rev']:
    display_df[col] = display_df[col].apply(lambda x: f"${x:,.0f}")

st.dataframe(display_df, use_container_width=True, height=400)

# -------- Stress Test Scenarios --------
st.subheader("🧪 Stress Test Scenarios")
st.markdown("Compare performance under different market conditions and assumptions.")

def annual_total(with_overrides):
    p = dict(
        leads_per_month=leads_per_month,
        lead_to_pilot=lead_to_pilot,
        pilot_price=pilot_price,
        pilot_to_license=pilot_to_license,
        license_price=license_price,
        license_to_upsell=license_to_upsell,
        upsell_price=upsell_price,
        enterprise_deals=enterprise_deals,
        enterprise_value=enterprise_value
    )
    p.update(with_overrides)
    d = monthly_projection(**p)
    return int(d["Total Rev"].sum())

# Define stress test scenarios
worst = dict(
    lead_to_pilot=max(0.05, lead_to_pilot * 0.6),
    pilot_price=max(5000, pilot_price * 0.8),
    pilot_to_license=max(0.1, pilot_to_license * 0.6),
    license_price=max(20000, license_price * 0.9),
    license_to_upsell=max(0.05, license_to_upsell * 0.6),
    upsell_price=max(30000, upsell_price * 0.7),
    enterprise_deals=max(0, enterprise_deals - 1),
    enterprise_value=max(100000, enterprise_value * 0.75)
)

expected = dict()  # current inputs

best = dict(
    lead_to_pilot=min(1.0, lead_to_pilot * 1.4),
    pilot_price=pilot_price * 1.2,
    pilot_to_license=min(1.0, pilot_to_license * 1.3),
    license_price=license_price * 1.15,
    license_to_upsell=min(1.0, license_to_upsell * 1.4),
    upsell_price=upsell_price * 1.3,
    enterprise_deals=enterprise_deals + 1,
    enterprise_value=enterprise_value * 1.25
)

# Display stress test results
colw, cole, colb = st.columns(3)

with colw:
    st.metric(
        "🔥 Worst Case (Year)", 
        f"${annual_total(worst):,}",
        delta=f"{annual_total(worst) - annual_total(expected):,}",
        delta_color="inverse"
    )
    st.caption("Economic downturn, increased competition")

with cole:
    st.metric(
        "📊 Expected (Year)", 
        f"${annual_total(expected):,}",
        delta="Baseline"
    )
    st.caption("Current market conditions")

with colb:
    st.metric(
        "🚀 Best Case (Year)", 
        f"${annual_total(best):,}",
        delta=f"{annual_total(best) - annual_total(expected):,}",
        delta_color="normal"
    )
    st.caption("Market expansion, strong execution")

# -------- Sensitivity Analysis --------
st.subheader("📊 Sensitivity Analysis")
st.markdown("See how changes in key variables affect your annual revenue.")

# Create sensitivity matrix
sensitivity_vars = {
    'Lead Volume': leads_per_month,
    'Lead → Pilot': lead_to_pilot,
    'Pilot Price': pilot_price,
    'Pilot → License': pilot_to_license,
    'License Price': license_price,
    'License → Upsell': license_to_upsell,
    'Upsell Price': upsell_price
}

sensitivity_changes = [-20, -10, 0, 10, 20]  # percentage changes
sensitivity_results = []

for var_name, base_value in sensitivity_vars.items():
    row = [var_name]
    for change_pct in sensitivity_changes:
        if 'Price' in var_name:
            new_value = base_value * (1 + change_pct / 100)
        elif 'Volume' in var_name:
            new_value = int(base_value * (1 + change_pct / 100))
        else:  # conversion rates
            new_value = min(1.0, max(0.0, base_value * (1 + change_pct / 100)))
        
        # Create override dict
        override = {}
        if 'Lead Volume' in var_name:
            override['leads_per_month'] = new_value
        elif 'Lead → Pilot' in var_name:
            override['lead_to_pilot'] = new_value
        elif 'Pilot Price' in var_name:
            override['pilot_price'] = new_value
        elif 'Pilot → License' in var_name:
            override['pilot_to_license'] = new_value
        elif 'License Price' in var_name:
            override['license_price'] = new_value
        elif 'License → Upsell' in var_name:
            override['license_to_upsell'] = new_value
        elif 'Upsell Price' in var_name:
            override['upsell_price'] = new_value
        
        revenue = annual_total(override)
        row.append(revenue)
    
    sensitivity_results.append(row)

# Create sensitivity dataframe
sensitivity_df = pd.DataFrame(
    sensitivity_results,
    columns=['Variable', '-20%', '-10%', 'Baseline', '+10%', '+20%']
)

st.dataframe(sensitivity_df, use_container_width=True)

# -------- ROI Calculator --------
st.subheader("💡 ROI Calculator")
st.markdown("Calculate return on investment for different marketing and sales investments.")

col1, col2 = st.columns(2)

with col1:
    st.subheader("Marketing Investment")
    marketing_budget = st.number_input("Monthly Marketing Budget ($)", min_value=0, value=5000, step=500)
    lead_cost = st.number_input("Cost per Lead ($)", min_value=0, value=50, step=5)
    
    # Calculate marketing ROI
    total_marketing_cost = marketing_budget * 12
    total_leads_generated = marketing_budget / lead_cost * 12 if lead_cost > 0 else 0
    marketing_roi = ((annual_total(expected) - total_marketing_cost) / total_marketing_cost * 100) if total_marketing_cost > 0 else 0

with col2:
    st.subheader("Sales Investment")
    sales_team_size = st.number_input("Sales Team Size", min_value=0, value=2, step=1)
    sales_salary = st.number_input("Average Sales Salary ($/year)", min_value=0, value=80000, step=5000)
    
    # Calculate sales ROI
    total_sales_cost = sales_team_size * sales_salary
    sales_roi = ((annual_total(expected) - total_sales_cost) / total_sales_cost * 100) if total_sales_cost > 0 else 0

# Display ROI results
st.markdown("### 📈 Investment Returns")
col1, col2, col3 = st.columns(3)

with col1:
    st.metric("Marketing ROI", f"{marketing_roi:.1f}%", 
              delta=f"${annual_total(expected) - total_marketing_cost:,.0f} net profit")

with col2:
    st.metric("Sales ROI", f"{sales_roi:.1f}%",
              delta=f"${annual_total(expected) - total_sales_cost:,.0f} net profit")

with col3:
    total_investment = total_marketing_cost + total_sales_cost
    overall_roi = ((annual_total(expected) - total_investment) / total_investment * 100) if total_investment > 0 else 0
    st.metric("Overall ROI", f"{overall_roi:.1f}%",
              delta=f"${annual_total(expected) - total_investment:,.0f} net profit")

# -------- Export Options --------
st.subheader("💾 Export & Share")
st.markdown("Download your funnel analysis for presentations and planning.")

# Create export data
export_data = {
    'Funnel Parameters': {
        'Leads per Month': leads_per_month,
        'Lead to Pilot Conversion': f"{lead_to_pilot:.1%}",
        'Pilot Price': f"${pilot_price:,}",
        'Pilot to License Conversion': f"{pilot_to_license:.1%}",
        'License Price': f"${license_price:,}",
        'License to Upsell Conversion': f"{license_to_upsell:.1%}",
        'Upsell Price': f"${upsell_price:,}",
        'Enterprise Deals per Year': enterprise_deals,
        'Enterprise Deal Value': f"${enterprise_value:,}"
    },
    'Annual Results': {
        'Total Revenue': f"${annual_total(expected):,}",
        'Total Pilots': int(df["Pilots"].sum()),
        'Total Licenses': int(df["Licenses"].sum()),
        'Total Upsells': int(df["Upsells"].sum()),
        'Total Enterprise Deals': enterprise_deals
    }
}

col1, col2 = st.columns(2)

with col1:
    # Export to CSV
    csv_data = df.to_csv(index=False)
    st.download_button(
        label="📊 Download Monthly Data (CSV)",
        data=csv_data,
        file_name="aurora_funnel_monthly_data.csv",
        mime="text/csv"
    )

with col2:
    # Export summary
    summary_data = pd.DataFrame([
        ["Parameter", "Value"],
        ["Leads per Month", leads_per_month],
        ["Lead to Pilot Conversion", f"{lead_to_pilot:.1%}"],
        ["Pilot Price", f"${pilot_price:,}"],
        ["Pilot to License Conversion", f"{pilot_to_license:.1%}"],
        ["License Price", f"${license_price:,}"],
        ["License to Upsell Conversion", f"{license_to_upsell:.1%}"],
        ["Upsell Price", f"${upsell_price:,}"],
        ["Enterprise Deals per Year", enterprise_deals],
        ["Enterprise Deal Value", f"${enterprise_value:,}"],
        ["", ""],
        ["Annual Revenue", f"${annual_total(expected):,}"],
        ["Monthly Average", f"${annual_total(expected) // 12:,}"],
        ["Worst Case", f"${annual_total(worst):,}"],
        ["Best Case", f"${annual_total(best):,}"]
    ])
    
    summary_csv = summary_data.to_csv(index=False, header=False)
    st.download_button(
        label="📋 Download Summary (CSV)",
        data=summary_csv,
        file_name="aurora_funnel_summary.csv",
        mime="text/csv"
    )

# -------- Footer --------
st.markdown("---")
st.markdown("""
**🚀 How to run this dashboard:**  
1. Install requirements: `pip install streamlit pandas matplotlib numpy`  
2. Run the app: `streamlit run aroura_funnel_app.py`  
3. Open your browser to the local URL shown in the terminal

**💡 Pro Tips:**  
- Use the sidebar controls to adjust your funnel parameters  
- Compare different scenarios with the stress test section  
- Export data for presentations and planning  
- The sensitivity analysis shows which variables have the biggest impact on revenue
""")

st.markdown("*Built with ❤️ for Aurora licensing professionals*")
