import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
import json

# ── REALISTIC SRI LANKAN BUSINESS TRAINING DATA ───────────────────────────────
def generate_srilanka_training_data():
    """
    Generate realistic Sri Lankan small business training data
    Based on typical business patterns in Sri Lanka
    """
    np.random.seed(42)

    businesses = []

    # ── CATEGORY 1: HIGH PERFORMING BUSINESSES (score 70-95) ──
    # Established grocery stores, pharmacies, hardware shops
    for _ in range(200):
        income = np.random.uniform(150000, 500000)
        expenses = income * np.random.uniform(0.45, 0.65)
        years = np.random.uniform(5, 20)
        businesses.append({
            'monthly_income': income,
            'monthly_expenses': expenses,
            'years_in_business': years,
            'cash_flow_ratio': (income - expenses) / income,
            'expense_ratio': expenses / income,
            'income_stability': np.random.uniform(0.75, 1.0),
            'debt_to_income': np.random.uniform(0.05, 0.25),
            'transaction_frequency': np.random.uniform(40, 100),
            'score_range': (70, 95),
            'risk': 'Low'
        })

    # ── CATEGORY 2: MEDIUM PERFORMING BUSINESSES (score 40-69) ──
    # Small retail shops, food stalls, service businesses
    for _ in range(300):
        income = np.random.uniform(50000, 200000)
        expenses = income * np.random.uniform(0.55, 0.80)
        years = np.random.uniform(1, 8)
        businesses.append({
            'monthly_income': income,
            'monthly_expenses': expenses,
            'years_in_business': years,
            'cash_flow_ratio': (income - expenses) / income,
            'expense_ratio': expenses / income,
            'income_stability': np.random.uniform(0.50, 0.80),
            'debt_to_income': np.random.uniform(0.20, 0.50),
            'transaction_frequency': np.random.uniform(15, 50),
            'score_range': (40, 69),
            'risk': 'Medium'
        })

    # ── CATEGORY 3: LOW PERFORMING BUSINESSES (score 10-39) ──
    # New businesses, struggling shops, high debt businesses
    for _ in range(200):
        income = np.random.uniform(10000, 80000)
        expenses = income * np.random.uniform(0.75, 0.98)
        years = np.random.uniform(0.1, 3)
        businesses.append({
            'monthly_income': income,
            'monthly_expenses': expenses,
            'years_in_business': years,
            'cash_flow_ratio': (income - expenses) / income,
            'expense_ratio': expenses / income,
            'income_stability': np.random.uniform(0.20, 0.55),
            'debt_to_income': np.random.uniform(0.45, 0.80),
            'transaction_frequency': np.random.uniform(2, 20),
            'score_range': (10, 39),
            'risk': 'High'
        })

    # ── CATEGORY 4: SEASONAL BUSINESSES (score 45-75) ──
    # Tourism, agriculture, festival-based businesses
    for _ in range(150):
        income = np.random.uniform(80000, 300000)
        expenses = income * np.random.uniform(0.50, 0.75)
        years = np.random.uniform(2, 10)
        businesses.append({
            'monthly_income': income,
            'monthly_expenses': expenses,
            'years_in_business': years,
            'cash_flow_ratio': (income - expenses) / income,
            'expense_ratio': expenses / income,
            'income_stability': np.random.uniform(0.40, 0.70),
            'debt_to_income': np.random.uniform(0.15, 0.40),
            'transaction_frequency': np.random.uniform(20, 60),
            'score_range': (45, 75),
            'risk': 'Medium'
        })

    # ── CATEGORY 5: MICRO BUSINESSES (score 30-60) ──
    # Street vendors, home businesses, freelancers
    for _ in range(150):
        income = np.random.uniform(15000, 60000)
        expenses = income * np.random.uniform(0.60, 0.85)
        years = np.random.uniform(0.5, 5)
        businesses.append({
            'monthly_income': income,
            'monthly_expenses': expenses,
            'years_in_business': years,
            'cash_flow_ratio': (income - expenses) / income,
            'expense_ratio': expenses / income,
            'income_stability': np.random.uniform(0.35, 0.65),
            'debt_to_income': np.random.uniform(0.25, 0.55),
            'transaction_frequency': np.random.uniform(5, 25),
            'score_range': (30, 60),
            'risk': 'Medium'
        })

    # Build feature matrix and labels
    X = []
    y_scores = []
    y_risk = []

    for b in businesses:
        # Calculate realistic score
        base_min, base_max = b['score_range']
        
        # Score formula based on multiple factors
        score = base_min + (base_max - base_min) * (
            0.30 * b['cash_flow_ratio'] +
            0.20 * (1 - b['expense_ratio']) +
            0.15 * min(1.0, b['years_in_business'] / 10) +
            0.15 * b['income_stability'] +
            0.10 * (1 - b['debt_to_income']) +
            0.10 * min(1.0, b['transaction_frequency'] / 100)
        )

        # Add small noise for realism
        score += np.random.uniform(-3, 3)
        score = max(10, min(100, round(score)))

        X.append([
            b['monthly_income'],
            b['monthly_expenses'],
            b['years_in_business'],
            b['cash_flow_ratio'],
            b['expense_ratio'],
            b['income_stability'],
            b['debt_to_income'],
            b['transaction_frequency'],
        ])
        y_scores.append(score)
        y_risk.append(b['risk'])

    return np.array(X), np.array(y_scores), np.array(y_risk)


def train_advanced_ml_model():
    """
    Train advanced ML model with Sri Lankan business data
    Returns trained models + accuracy metrics
    """
    print("📊 Generating Sri Lankan business training data...")
    X, y_scores, y_risk = generate_srilanka_training_data()

    # Split data for training and testing
    X_train, X_test, y_score_train, y_score_test, y_risk_train, y_risk_test = train_test_split(
        X, y_scores, y_risk, test_size=0.2, random_state=42
    )

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # ── TRAIN GRADIENT BOOSTING FOR SCORE PREDICTION ──
    print("🤖 Training Gradient Boosting model...")
    gb_model = GradientBoostingRegressor(
        n_estimators=300,
        max_depth=5,
        learning_rate=0.05,
        min_samples_split=4,
        subsample=0.8,
        random_state=42
    )
    gb_model.fit(X_train_scaled, y_score_train)

    # Score prediction accuracy (R² score)
    score_accuracy = gb_model.score(X_test_scaled, y_score_test)

    # ── TRAIN RANDOM FOREST FOR RISK CLASSIFICATION ──
    print("🌲 Training Random Forest model...")
    rf_model = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        min_samples_split=3,
        min_samples_leaf=2,
        random_state=42,
        class_weight='balanced'
    )
    rf_model.fit(X_train_scaled, y_risk_train)

    # Risk classification accuracy
    y_risk_pred = rf_model.predict(X_test_scaled)
    risk_accuracy = accuracy_score(y_risk_test, y_risk_pred)

    # Cross validation score
    cv_scores = cross_val_score(rf_model, X_train_scaled, y_risk_train, cv=5)

    # Confusion matrix
    cm = confusion_matrix(y_risk_test, y_risk_pred, labels=['Low', 'Medium', 'High'])

    # Classification report
    report = classification_report(y_risk_test, y_risk_pred, output_dict=True)

    # Store metrics
    metrics = {
        'score_r2': round(float(score_accuracy) * 100, 2),
        'risk_accuracy': round(float(risk_accuracy) * 100, 2),
        'cv_mean': round(float(cv_scores.mean()) * 100, 2),
        'cv_std': round(float(cv_scores.std()) * 100, 2),
        'confusion_matrix': cm.tolist(),
        'confusion_labels': ['Low', 'Medium', 'High'],
        'precision_low': round(report.get('Low', {}).get('precision', 0) * 100, 1),
        'precision_medium': round(report.get('Medium', {}).get('precision', 0) * 100, 1),
        'precision_high': round(report.get('High', {}).get('precision', 0) * 100, 1),
        'recall_low': round(report.get('Low', {}).get('recall', 0) * 100, 1),
        'recall_medium': round(report.get('Medium', {}).get('recall', 0) * 100, 1),
        'recall_high': round(report.get('High', {}).get('recall', 0) * 100, 1),
        'training_samples': len(X_train),
        'test_samples': len(X_test),
        'total_samples': len(X),
    }

    print(f"✅ Gradient Boosting R²: {metrics['score_r2']}%")
    print(f"✅ Random Forest Accuracy: {metrics['risk_accuracy']}%")
    print(f"✅ Cross Validation: {metrics['cv_mean']}% ± {metrics['cv_std']}%")

    return gb_model, rf_model, scaler, metrics


# ── TRAIN MODELS ON SERVER START ─────────────────────────────────────────────
print("🚀 Initializing FinSecure ML Engine...")
GB_MODEL, RF_MODEL, SCALER, MODEL_METRICS = train_advanced_ml_model()
print("🎯 ML Engine ready!")

# Feature names
FEATURE_NAMES = [
    'Monthly Income',
    'Monthly Expenses',
    'Years in Business',
    'Cash Flow Ratio',
    'Expense Ratio',
    'Income Stability',
    'Debt to Income Ratio',
    'Transaction Frequency',
]


def calculate_credit_score(business):
    """
    Advanced ML credit score using trained Sri Lankan business model
    """
    from .models import Transaction

    # Get transaction data
    transactions = Transaction.objects.filter(business=business)
    total_income_tx = sum(
        float(t.amount) for t in transactions
        if t.transaction_type == 'income'
    )
    transaction_count = transactions.count()

    monthly_income = float(business.monthly_income)
    monthly_expenses = float(business.monthly_expenses)
    years = float(business.years_in_business)

    # Calculate derived features
    cash_flow_ratio = (
        (monthly_income - monthly_expenses) / monthly_income
        if monthly_income > 0 else 0
    )
    expense_ratio = (
        monthly_expenses / monthly_income
        if monthly_income > 0 else 1
    )

    # Income stability from transactions
    expected_annual = monthly_income * 12
    income_stability = (
        min(1.0, total_income_tx / expected_annual)
        if expected_annual > 0 else 0.5
    )
    income_stability = max(0.3, income_stability)

    # Debt to income estimation
    debt_to_income = min(0.8, expense_ratio * 0.7)

    # Transaction frequency
    tx_frequency = min(100, transaction_count * 2)

    # Build feature vector
    features = np.array([[
        monthly_income,
        monthly_expenses,
        years,
        cash_flow_ratio,
        expense_ratio,
        income_stability,
        debt_to_income,
        tx_frequency,
    ]])

    # Scale and predict
    features_scaled = SCALER.transform(features)
    raw_score = GB_MODEL.predict(features_scaled)[0]
    score = int(max(10, min(100, round(raw_score))))

    # Risk classification
    risk_level = RF_MODEL.predict(features_scaled)[0]
    risk_proba = RF_MODEL.predict_proba(features_scaled)[0]
    risk_classes = RF_MODEL.classes_
    proba_dict = {
        cls: float(round(prob * 100, 1))
        for cls, prob in zip(risk_classes, risk_proba)
    }

    probability_default = round(100 - score, 1)

    # Feature importances
    importances = RF_MODEL.feature_importances_
    feature_importance_list = sorted([
        {
            'feature': FEATURE_NAMES[i],
            'importance': round(float(importances[i]) * 100, 1)
        }
        for i in range(len(FEATURE_NAMES))
    ], key=lambda x: x['importance'], reverse=True)

    # Generate insights
    factors = generate_ai_insights(
        score, risk_level, cash_flow_ratio,
        expense_ratio, years, monthly_income,
        monthly_expenses, income_stability,
        feature_importance_list, proba_dict
    )

    return {
        'score': score,
        'risk_level': risk_level,
        'probability_default': probability_default,
        'factors': factors,
        'feature_importance': feature_importance_list,
        'risk_probabilities': proba_dict,
        'model_metrics': MODEL_METRICS,
        'model_info': {
            'algorithm': 'Gradient Boosting + Random Forest Ensemble',
            'features_used': len(FEATURE_NAMES),
            'training_samples': MODEL_METRICS['total_samples'],
            'model_version': '3.0',
            'accuracy': MODEL_METRICS['risk_accuracy'],
        }
    }


def generate_ai_insights(score, risk_level, cash_flow_ratio,
                          expense_ratio, years, monthly_income,
                          monthly_expenses, income_stability,
                          feature_importance, risk_proba):
    """Generate detailed AI insights"""
    insights = []

    # Cash flow
    if cash_flow_ratio > 0.3:
        insights.append({
            'type': 'positive', 'category': 'Cash Flow',
            'message': f'Strong cash flow ratio of {round(cash_flow_ratio*100)}% indicates healthy operations'
        })
    elif cash_flow_ratio > 0.1:
        insights.append({
            'type': 'warning', 'category': 'Cash Flow',
            'message': f'Moderate cash flow of {round(cash_flow_ratio*100)}%. Reducing expenses will improve score'
        })
    else:
        insights.append({
            'type': 'negative', 'category': 'Cash Flow',
            'message': f'Low cash flow ratio of {round(cash_flow_ratio*100)}%. Urgent financial review needed'
        })

    # Expenses
    if expense_ratio < 0.5:
        insights.append({
            'type': 'positive', 'category': 'Expense Management',
            'message': f'Excellent expense control at {round(expense_ratio*100)}% of income'
        })
    elif expense_ratio < 0.75:
        insights.append({
            'type': 'warning', 'category': 'Expense Management',
            'message': f'Expenses at {round(expense_ratio*100)}% of income. Consider cost reduction'
        })
    else:
        insights.append({
            'type': 'negative', 'category': 'Expense Management',
            'message': f'High expenses at {round(expense_ratio*100)}% of income. Immediate action needed'
        })

    # Business maturity
    if years >= 5:
        insights.append({
            'type': 'positive', 'category': 'Business Maturity',
            'message': f'{int(years)} years in business shows strong stability and market presence'
        })
    elif years >= 2:
        insights.append({
            'type': 'warning', 'category': 'Business Maturity',
            'message': f'{int(years)} years in business. Still building credit history'
        })
    else:
        insights.append({
            'type': 'negative', 'category': 'Business Maturity',
            'message': f'Less than 2 years in business increases lending risk'
        })

    # Revenue
    if monthly_income > 200000:
        insights.append({
            'type': 'positive', 'category': 'Revenue',
            'message': f'Strong revenue of LKR {int(monthly_income):,} demonstrates business viability'
        })
    elif monthly_income > 50000:
        insights.append({
            'type': 'warning', 'category': 'Revenue',
            'message': f'Moderate revenue of LKR {int(monthly_income):,}. Growth potential exists'
        })
    else:
        insights.append({
            'type': 'negative', 'category': 'Revenue',
            'message': f'Low revenue of LKR {int(monthly_income):,}. Business scaling needed'
        })

    return insights


def get_loan_recommendation(business, requested_amount):
    """AI loan recommendation engine"""
    score_data = calculate_credit_score(business)
    score = score_data['score']
    monthly_income = float(business.monthly_income)
    monthly_expenses = float(business.monthly_expenses)
    net_monthly = monthly_income - monthly_expenses

    if score >= 70:
        max_multiplier = 24
        interest_rate = 8.5
    elif score >= 50:
        max_multiplier = 18
        interest_rate = 12.0
    elif score >= 30:
        max_multiplier = 12
        interest_rate = 16.5
    else:
        max_multiplier = 6
        interest_rate = 22.0

    max_recommended = net_monthly * max_multiplier
    monthly_payment = requested_amount / 24
    affordability = (
        (monthly_payment / net_monthly * 100)
        if net_monthly > 0 else 100
    )

    return {
        'recommended_amount': round(max_recommended),
        'max_amount': round(max_recommended * 1.2),
        'suggested_interest_rate': interest_rate,
        'affordability_ratio': round(affordability, 1),
        'monthly_payment_estimate': round(monthly_payment),
        'recommendation': (
            'Approved' if score >= 50 and affordability < 50
            else 'Review Required' if score >= 30
            else 'Not Recommended'
        ),
    }