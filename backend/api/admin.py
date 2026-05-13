from django.contrib import admin
from .models import BusinessProfile, CreditScore

@admin.register(BusinessProfile)
class BusinessProfileAdmin(admin.ModelAdmin):
    list_display = ('business_name', 'owner_name', 'district', 'years_in_business')

@admin.register(CreditScore)
class CreditScoreAdmin(admin.ModelAdmin):
    list_display = ('business', 'score', 'risk_level', 'created_at')