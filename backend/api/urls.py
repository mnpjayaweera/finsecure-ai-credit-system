from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/email-login/', views.email_login, name='email_login'),
    path('auth/register/', views.register, name='register'),

    # Dashboard
    path('dashboard/', views.dashboard_data, name='dashboard'),

    # Credit Score
    path('generate-score/<uuid:business_id>/', views.generate_credit_score, name='generate_score'),
    path('business-scores/<uuid:business_id>/', views.get_business_scores, name='business_scores'),
    path('generate-my-score/', views.generate_my_score, name='generate_my_score'),

    # Transactions
    path('transactions/', views.transactions, name='transactions'),

    # Loans
    path('loans/', views.loan_applications, name='loan_applications'),

    # Bank endpoints
    path('bank/dashboard/', views.bank_dashboard, name='bank_dashboard'),
    path('bank/review/<uuid:application_id>/', views.review_application, name='review_application'),
    path('bank/application/<uuid:application_id>/', views.application_detail, name='application_detail'),

    # Credit Report
    path('credit-report/', views.credit_report, name='credit_report'),

    # Settings
    path('settings/', views.settings_profile, name='settings_profile'),
    path('settings/change-password/', views.change_password, name='change_password'),
    path('upload-photo/', views.upload_business_photo),
    path('upload-certificate/', views.upload_certificate),

    # AI/ML endpoints
    path('ai-analysis/', views.ai_analysis, name='ai_analysis'),
    path('chatbot/', views.chatbot, name='chatbot'),

    # ═══════════════════════════════════════════════════════════
    # 🆕 NEW: Bank Comparison & Multi-Send Endpoints
    # ═══════════════════════════════════════════════════════════
    path('banks/', views.list_banks, name='list_banks'),
    path('banks/<uuid:bank_id>/', views.bank_detail, name='bank_detail'),
    path('loans/send-to-multiple/', views.send_to_multiple_banks, name='send_to_multiple_banks'),
    path('bank/verify/<uuid:application_id>/', views.verify_business, name='verify_business'),
]