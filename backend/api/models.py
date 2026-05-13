from django.db import models
from django.contrib.auth.models import User
import uuid


# ── BUSINESS PROFILE MODEL ────────────────────────────────────────────────────
class BusinessProfile(models.Model):
    
    BUSINESS_TYPES = [
        ('grocery', 'Grocery Shop'),
        ('restaurant', 'Restaurant'),
        ('textile', 'Textile Shop'),
        ('hardware', 'Hardware Store'),
        ('pharmacy', 'Pharmacy'),
        ('farmer', 'Farmer'),
        ('other', 'Other'),
    ]
    
    DISTRICTS = [
        ('colombo', 'Colombo'),
        ('gampaha', 'Gampaha'),
        ('kalutara', 'Kalutara'),
        ('kandy', 'Kandy'),
        ('galle', 'Galle'),
        ('other', 'Other'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    business_name = models.CharField(max_length=200)
    owner_name = models.CharField(max_length=200)
    business_type = models.CharField(max_length=50, choices=BUSINESS_TYPES)
    district = models.CharField(max_length=50, choices=DISTRICTS)
    years_in_business = models.IntegerField(default=1)
    monthly_income = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    monthly_expenses = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    phone_number = models.CharField(max_length=15)
    created_at = models.DateTimeField(auto_now_add=True)

    # Business Photo, Certificate, and Location
    business_photo = models.ImageField(upload_to='business_photos/', blank=True, null=True)
    registration_certificate = models.FileField(upload_to='certificates/', blank=True, null=True)
    business_address = models.CharField(max_length=500, blank=True, default='')
    business_latitude = models.DecimalField(max_digits=10, decimal_places=7, blank=True, null=True)
    business_longitude = models.DecimalField(max_digits=10, decimal_places=7, blank=True, null=True)
    
    def __str__(self):
        return self.business_name


# ── CREDIT SCORE MODEL ────────────────────────────────────────────────────────
class CreditScore(models.Model):
    
    RISK_LEVELS = [
        ('Low', 'Low Risk'),
        ('Medium', 'Medium Risk'),
        ('High', 'High Risk'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business = models.ForeignKey(BusinessProfile, on_delete=models.CASCADE, related_name='credit_scores')
    score = models.IntegerField(default=0)
    risk_level = models.CharField(max_length=10, choices=RISK_LEVELS, default='Medium')
    probability_default = models.DecimalField(max_digits=5, decimal_places=4, default=0.1)
    factors = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.business.business_name} - Score: {self.score}"


# ── TRANSACTION MODEL ─────────────────────────────────────────────────────────
class Transaction(models.Model):
    
    TRANSACTION_TYPES = [
        ('income', 'Income'),
        ('expense', 'Expense'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business = models.ForeignKey(BusinessProfile, on_delete=models.CASCADE, related_name='transactions')
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.CharField(max_length=200)
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.business.business_name} - {self.transaction_type} - {self.amount}"


# ── FINANCIAL COMPANY (BANK) MODEL ────────────────────────────────────────────
class FinancialCompany(models.Model):
    """Banks and financial institutions that offer loans to businesses"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    short_name = models.CharField(max_length=50, blank=True)
    logo = models.ImageField(upload_to='bank_logos/', blank=True, null=True)
    description = models.TextField(blank=True)
    
    # Loan Rules / Eligibility Criteria
    min_credit_score = models.IntegerField(default=500)
    min_loan_amount = models.DecimalField(max_digits=12, decimal_places=2, default=50000)
    max_loan_amount = models.DecimalField(max_digits=12, decimal_places=2, default=5000000)
    interest_rate = models.DecimalField(max_digits=5, decimal_places=2, default=12.5)
    max_repayment_months = models.IntegerField(default=60)
    min_business_years = models.IntegerField(default=1)
    min_monthly_income = models.DecimalField(max_digits=10, decimal_places=2, default=50000)
    processing_fee_percent = models.DecimalField(max_digits=5, decimal_places=2, default=1.0)
    special_features = models.TextField(blank=True)
    
    # Contact Info (Head Office)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    whatsapp = models.CharField(max_length=20, blank=True)
    website = models.URLField(blank=True)
    facebook = models.URLField(blank=True)
    head_office_address = models.CharField(max_length=500, blank=True)
    operating_hours = models.CharField(max_length=200, blank=True, default='Mon-Fri: 9 AM - 3 PM')
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Financial Company'
        verbose_name_plural = 'Financial Companies'
    
    def __str__(self):
        return self.name


# ── BANK BRANCH MODEL ─────────────────────────────────────────────────────────
class BankBranch(models.Model):
    """Branches of financial companies for nearest-branch verification visits"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    bank = models.ForeignKey(FinancialCompany, on_delete=models.CASCADE, related_name='branches')
    branch_name = models.CharField(max_length=200)
    address = models.CharField(max_length=500)
    district = models.CharField(max_length=50)
    city = models.CharField(max_length=100, blank=True)
    
    # GPS Location (for nearest branch calculation)
    latitude = models.DecimalField(max_digits=10, decimal_places=7)
    longitude = models.DecimalField(max_digits=10, decimal_places=7)
    
    # Branch Contact
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    manager_name = models.CharField(max_length=200, blank=True)
    
    # Officer who manages this branch (for filtering applications)
    officer = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='managed_branches'
    )
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Bank Branch'
        verbose_name_plural = 'Bank Branches'
    
    def __str__(self):
        return f"{self.bank.name} - {self.branch_name}"


# ── LOAN APPLICATION MODEL ────────────────────────────────────────────────────
class LoanApplication(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    PURPOSE_CHOICES = [
        ('expansion', 'Business Expansion'),
        ('equipment', 'Equipment Purchase'),
        ('inventory', 'Inventory/Stock'),
        ('working_capital', 'Working Capital'),
        ('other', 'Other'),
    ]
    
    VERIFICATION_STATUS = [
        ('pending', 'Visit Pending'),
        ('verified', 'Verified - Real Business'),
        ('fake', 'Could Not Verify - Fake'),
        ('not_required', 'Not Required'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business = models.ForeignKey(BusinessProfile, on_delete=models.CASCADE, related_name='loan_applications')
    amount_requested = models.DecimalField(max_digits=12, decimal_places=2)
    purpose = models.CharField(max_length=50, choices=PURPOSE_CHOICES)
    repayment_period = models.IntegerField(default=12)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    bank_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    receipt = models.ImageField(upload_to='receipts/', blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # NEW: Bank and Branch Assignment
    bank = models.ForeignKey(
        FinancialCompany,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='loan_applications'
    )
    assigned_branch = models.ForeignKey(
        BankBranch,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='loan_applications'
    )
    distance_km = models.DecimalField(max_digits=8, decimal_places=2, blank=True, null=True)
    
    # NEW: Physical Verification (Officer Visits Business)
    verification_status = models.CharField(max_length=20, choices=VERIFICATION_STATUS, default='pending')
    verification_date = models.DateTimeField(blank=True, null=True)
    verification_notes = models.TextField(blank=True)
    visited_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='verified_applications'
    )

    def __str__(self):
        return f"{self.business.business_name} - LKR {self.amount_requested} - {self.status}"