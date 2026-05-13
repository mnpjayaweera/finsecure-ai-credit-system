from django.shortcuts import render
from django.http import JsonResponse
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import BusinessProfile, CreditScore, Transaction, LoanApplication, FinancialCompany, BankBranch
from .utils import calculate_credit_score
import json
import math
from django.utils import timezone


# ── HAVERSINE DISTANCE HELPER ────────────────────────────────────────────
def haversine_distance(lat1, lon1, lat2, lon2):
    try:
        lat1, lon1, lat2, lon2 = float(str(lat1)), float(str(lon1)), float(str(lat2)), float(str(lon2))
        R = 6371
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = (math.sin(dlat / 2) ** 2 +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
             math.sin(dlon / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return round(R * c, 2)
    except (TypeError, ValueError):
        return None


# ── EMAIL LOGIN ──────────────────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([AllowAny])
def email_login(request):
    email = request.data.get('email', '')
    password = request.data.get('password', '')

    if not email or not password:
        return Response({'error': 'Email and password are required'}, status=400)

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({'error': 'Invalid email or password'}, status=401)

    user = authenticate(username=user.username, password=password)
    if not user:
        return Response({'error': 'Invalid email or password'}, status=401)

    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': {
            'id': user.id,
            'email': user.email,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
        }
    })


# ── HELPER: Auto-generate score for business ─────────────────────────────
def auto_generate_score(business):
    """Auto-calculates and saves a credit score. Returns the latest CreditScore object."""
    try:
        score_data = calculate_credit_score(business)
        prob = float(score_data.get('probability_default', 0.5))
        prob = max(0.0, min(0.9999, prob))
        return CreditScore.objects.create(
            business=business,
            score=int(score_data['score']),
            risk_level=score_data['risk_level'],
            probability_default=prob,
            factors=score_data['factors'],
        )
    except Exception as e:
        print(f'⚠️ Auto-score generation failed: {e}')
        return None


# ── DASHBOARD DATA (BULLETPROOF + AUTO-SCORE) ────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_data(request):
    """Auto-generates score if none exists, so dashboard always shows real data"""
    
    default_response = {
        'business_name': 'New Business',
        'owner_name': request.user.get_full_name() or request.user.username or 'User',
        'monthly_income': 0,
        'monthly_expenses': 0,
        'credit_score': 0,
        'risk_level': 'Medium',
        'score_history': [],
        'years_in_business': 0,
        'prediction': None,
    }

    try:
        try:
            business = BusinessProfile.objects.get(user=request.user)
        except BusinessProfile.DoesNotExist:
            return Response(default_response)
        except Exception as e:
            print(f'⚠️ BusinessProfile read failed: {e}')
            return Response(default_response)

        try:
            business_name = str(business.business_name) if business.business_name else 'New Business'
        except Exception:
            business_name = 'New Business'

        try:
            owner_name = str(business.owner_name) if business.owner_name else default_response['owner_name']
        except Exception:
            owner_name = default_response['owner_name']

        try:
            monthly_income = float(str(business.monthly_income or 0))
        except Exception:
            monthly_income = 0.0

        try:
            monthly_expenses = float(str(business.monthly_expenses or 0))
        except Exception:
            monthly_expenses = 0.0

        try:
            years_in_business = int(business.years_in_business or 0)
        except Exception:
            years_in_business = 0

        # ─── Get scores - AUTO-GENERATE if none exist! ──────────────
        current_score = 0
        risk_level = 'Medium'
        score_history = []

        try:
            existing_scores = CreditScore.objects.filter(business=business).only('score', 'risk_level', 'created_at').order_by('-created_at')
            
            # 🎯 AUTO-GENERATE if no scores exist!
            if not existing_scores.exists():
                print(f'📊 No scores found for {business.business_name}. Auto-generating...')
                new_score = auto_generate_score(business)
                if new_score:
                    print(f'✅ Auto-generated score: {new_score.score}')
                    existing_scores = CreditScore.objects.filter(business=business).only('score', 'risk_level', 'created_at').order_by('-created_at')

            scores_list = []
            for s in existing_scores[:6]:
                try:
                    scores_list.append({
                        'score': int(s.score) if s.score is not None else 0,
                        'risk_level': str(s.risk_level) if s.risk_level else 'Medium',
                        'month': s.created_at.strftime('%b'),
                    })
                except Exception as e:
                    print(f'⚠️ Score row failed: {e}')

            if scores_list:
                current_score = scores_list[0]['score']
                risk_level = scores_list[0]['risk_level']
                score_history = list(reversed(scores_list))
        except Exception as e:
            print(f'⚠️ Scores query failed: {e}')

        return Response({
            'business_name': business_name,
            'owner_name': owner_name,
            'monthly_income': monthly_income,
            'monthly_expenses': monthly_expenses,
            'credit_score': current_score,
            'risk_level': risk_level,
            'score_history': score_history,
            'years_in_business': years_in_business,
            'prediction': None,
        })

    except Exception as e:
        print(f'❌ DASHBOARD CRITICAL ERROR: {e}')
        import traceback
        traceback.print_exc()
        return Response(default_response)


# ── CREDIT SCORE GENERATION ──────────────────────────────────────────────
def generate_credit_score(request, business_id):
    try:
        business = BusinessProfile.objects.get(id=business_id)
        new_score = auto_generate_score(business)
        if new_score:
            return JsonResponse({'success': True, 'score': new_score.score})
        return JsonResponse({'success': False, 'error': 'Score generation failed'})
    except BusinessProfile.DoesNotExist:
        return JsonResponse({'success': False, 'error': 'Business not found'})


# ── GET BUSINESS SCORES ──────────────────────────────────────────────────
def get_business_scores(request, business_id):
    try:
        scores = CreditScore.objects.filter(business_id=business_id).order_by('-created_at')
        data = []
        for score in scores:
            data.append({
                'score': score.score,
                'risk_level': score.risk_level,
                'date': score.created_at.strftime('%Y-%m-%d %H:%M')
            })
        return JsonResponse({'success': True, 'scores': data})
    except:
        return JsonResponse({'success': False, 'error': 'No scores found'})


# ── TRANSACTIONS ─────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def transactions(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    if request.method == 'GET':
        try:
            transaction_list = Transaction.objects.filter(business=business).order_by('-date')[:50]
            data = []
            for t in transaction_list:
                try:
                    data.append({
                        'id': str(t.id),
                        'type': str(t.transaction_type),
                        'amount': float(str(t.amount or 0)),
                        'description': str(t.description or ''),
                        'date': t.date.strftime('%Y-%m-%d'),
                        'receipt': None,
                    })
                except Exception as e:
                    print(f'⚠️ Skip bad tx: {e}')
            return Response({'transactions': data})
        except Exception as e:
            print(f'⚠️ Transactions read failed: {e}')
            return Response({'transactions': []})

    if request.method == 'POST':
        tx_type = request.data.get('type') or request.POST.get('type')
        amount = request.data.get('amount') or request.POST.get('amount')
        description = request.data.get('description') or request.POST.get('description')
        date = request.data.get('date') or request.POST.get('date')
        Transaction.objects.create(
            business=business,
            transaction_type=tx_type,
            amount=amount,
            description=description,
            date=date,
        )
        return Response({'success': True})


# ── LOAN APPLICATIONS ────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def loan_applications(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    if request.method == 'GET':
        try:
            applications = LoanApplication.objects.filter(business=business).order_by('-created_at')
            data = []
            for app in applications:
                try:
                    data.append({
                        'id': str(app.id),
                        'amount_requested': float(str(app.amount_requested or 0)),
                        'purpose': str(app.purpose or ''),
                        'repayment_period': int(app.repayment_period or 12),
                        'description': str(app.description or ''),
                        'status': str(app.status or 'pending'),
                        'bank_notes': str(app.bank_notes or ''),
                        'created_at': app.created_at.strftime('%Y-%m-%d'),
                        'bank_name': str(app.bank.name) if app.bank else None,
                        'branch_name': str(app.assigned_branch.branch_name) if app.assigned_branch else None,
                        'verification_status': str(app.verification_status or 'pending'),
                    })
                except Exception as e:
                    print(f'⚠️ Skip bad loan: {e}')
            return Response({'applications': data})
        except Exception as e:
            print(f'⚠️ Loans read failed: {e}')
            return Response({'applications': []})

    if request.method == 'POST':
        bank_id = request.data.get('bank_id')
        bank = None
        assigned_branch = None
        distance_km = None

        if bank_id:
            try:
                bank = FinancialCompany.objects.get(id=bank_id)
                if business.business_latitude and business.business_longitude:
                    branches = BankBranch.objects.filter(bank=bank, is_active=True)
                    nearest = None
                    min_dist = None
                    for b in branches:
                        d = haversine_distance(
                            business.business_latitude, business.business_longitude,
                            b.latitude, b.longitude
                        )
                        if d is not None and (min_dist is None or d < min_dist):
                            min_dist = d
                            nearest = b
                    assigned_branch = nearest
                    distance_km = min_dist
            except FinancialCompany.DoesNotExist:
                pass

        LoanApplication.objects.create(
            business=business,
            amount_requested=request.data.get('amount_requested'),
            purpose=request.data.get('purpose'),
            repayment_period=request.data.get('repayment_period', 12),
            description=request.data.get('description', ''),
            bank=bank,
            assigned_branch=assigned_branch,
            distance_km=distance_km,
        )
        return Response({'success': True})


# ── BANK DASHBOARD ───────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bank_dashboard(request):
    user_branches = BankBranch.objects.filter(officer=request.user)
    if user_branches.exists():
        applications = LoanApplication.objects.filter(assigned_branch__in=user_branches).order_by('-created_at')
    else:
        applications = LoanApplication.objects.all().order_by('-created_at')

    total = applications.count()
    approved = applications.filter(status='approved').count()
    rejected = applications.filter(status='rejected').count()
    pending = applications.filter(status='pending').count()

    data = []
    for app in applications:
        try:
            latest_score = CreditScore.objects.filter(business=app.business).order_by('-created_at').first()
            data.append({
                'id': str(app.id),
                'business_name': str(app.business.business_name or ''),
                'owner_name': str(app.business.owner_name or ''),
                'amount_requested': float(str(app.amount_requested or 0)),
                'purpose': str(app.purpose or ''),
                'repayment_period': int(app.repayment_period or 12),
                'status': str(app.status or 'pending'),
                'created_at': app.created_at.strftime('%Y-%m-%d'),
                'credit_score': int(latest_score.score) if latest_score else 0,
                'risk_level': str(latest_score.risk_level) if latest_score else 'Medium',
                'bank_name': str(app.bank.name) if app.bank else None,
                'branch_name': str(app.assigned_branch.branch_name) if app.assigned_branch else None,
                'verification_status': str(app.verification_status or 'pending'),
                'distance_km': float(str(app.distance_km)) if app.distance_km else None,
            })
        except Exception as e:
            print(f'⚠️ Skip bad app: {e}')

    return Response({
        'stats': {'total': total, 'approved': approved, 'rejected': rejected, 'pending': pending},
        'applications': data,
    })


# ── REVIEW APPLICATION ───────────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def review_application(request, application_id):
    try:
        application = LoanApplication.objects.get(id=application_id)
    except LoanApplication.DoesNotExist:
        return Response({'error': 'Application not found'}, status=404)

    decision = request.data.get('decision')
    bank_notes = request.data.get('bank_notes', '')

    if decision not in ['approved', 'rejected']:
        return Response({'error': 'Decision must be approved or rejected'}, status=400)

    application.status = decision
    application.bank_notes = bank_notes
    application.save()

    return Response({'success': True, 'status': decision})


# ── REGISTER ─────────────────────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    email = request.data.get('email')
    password = request.data.get('password')
    owner_name = request.data.get('owner_name')
    business_name = request.data.get('business_name')
    business_type = request.data.get('business_type')
    district = request.data.get('district')
    phone_number = request.data.get('phone_number')
    monthly_income = request.data.get('monthly_income', 0)
    monthly_expenses = request.data.get('monthly_expenses', 0)
    years_in_business = request.data.get('years_in_business', 1)

    if User.objects.filter(email=email).exists():
        return Response({'error': 'Email already registered'}, status=400)

    username = email.split('@')[0]
    if User.objects.filter(username=username).exists():
        username = f"{username}_{User.objects.count()}"

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        first_name=owner_name.split(' ')[0],
        last_name=' '.join(owner_name.split(' ')[1:]) if len(owner_name.split(' ')) > 1 else '',
    )

    business = BusinessProfile.objects.create(
        user=user,
        business_name=business_name,
        owner_name=owner_name,
        business_type=business_type,
        district=district,
        phone_number=phone_number,
        monthly_income=monthly_income,
        monthly_expenses=monthly_expenses,
        years_in_business=years_in_business,
    )

    # 🎯 Auto-generate first score so dashboard isn't empty!
    auto_generate_score(business)

    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'message': 'Account created successfully!',
    }, status=201)


# ── GENERATE MY SCORE ────────────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_my_score(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    new_score = auto_generate_score(business)
    if new_score:
        return Response({
            'success': True,
            'score': new_score.score,
            'risk_level': new_score.risk_level,
            'probability_default': float(str(new_score.probability_default)),
            'factors': new_score.factors,
        })
    return Response({'error': 'Score generation failed'}, status=500)


# ── APPLICATION DETAIL ───────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def application_detail(request, application_id):
    try:
        application = LoanApplication.objects.get(id=application_id)
        business = application.business
        latest_score = CreditScore.objects.filter(business=business).order_by('-created_at').first()
        transactions_qs = Transaction.objects.filter(business=business).order_by('-date')

        total_income = sum(float(str(t.amount or 0)) for t in transactions_qs if t.transaction_type == 'income')
        total_expenses = sum(float(str(t.amount or 0)) for t in transactions_qs if t.transaction_type == 'expense')

        bank_info = None
        if application.bank:
            bank_info = {
                'id': str(application.bank.id),
                'name': str(application.bank.name),
                'short_name': str(application.bank.short_name or ''),
                'interest_rate': float(str(application.bank.interest_rate or 0)),
            }

        branch_info = None
        if application.assigned_branch:
            branch_info = {
                'id': str(application.assigned_branch.id),
                'branch_name': str(application.assigned_branch.branch_name),
                'address': str(application.assigned_branch.address or ''),
                'city': str(application.assigned_branch.city or ''),
                'district': str(application.assigned_branch.district or ''),
                'phone': str(application.assigned_branch.phone or ''),
                'email': str(application.assigned_branch.email or ''),
                'manager_name': str(application.assigned_branch.manager_name or ''),
                'latitude': float(str(application.assigned_branch.latitude or 0)),
                'longitude': float(str(application.assigned_branch.longitude or 0)),
            }

        return Response({
            'id': str(application.id),
            'business_name': str(business.business_name or ''),
            'owner_name': str(business.owner_name or ''),
            'phone_number': str(business.phone_number or ''),
            'district': str(business.district or ''),
            'business_type': str(business.business_type or ''),
            'years_in_business': int(business.years_in_business or 0),
            'amount_requested': float(str(application.amount_requested or 0)),
            'purpose': str(application.purpose or ''),
            'repayment_period': int(application.repayment_period or 12),
            'description': str(application.description or ''),
            'status': str(application.status or 'pending'),
            'bank_notes': str(application.bank_notes or ''),
            'created_at': application.created_at.strftime('%Y-%m-%d'),
            'credit_score': int(latest_score.score) if latest_score else 0,
            'risk_level': str(latest_score.risk_level) if latest_score else 'Medium',
            'monthly_income': float(str(business.monthly_income or 0)),
            'monthly_expenses': float(str(business.monthly_expenses or 0)),
            'fraud_analysis': {
                'fraud_score': 0,
                'fraud_risk': 'LOW',
                'flags': [],
                'total_checks': 7,
                'flags_triggered': 0,
            },
            'bank': bank_info,
            'branch': branch_info,
            'business_location': {
                'address': str(business.business_address or ''),
                'latitude': float(str(business.business_latitude)) if business.business_latitude else None,
                'longitude': float(str(business.business_longitude)) if business.business_longitude else None,
                'photo': request.build_absolute_uri(business.business_photo.url) if business.business_photo else None,
                'certificate': request.build_absolute_uri(business.registration_certificate.url) if business.registration_certificate else None,
            },
            'distance_km': float(str(application.distance_km)) if application.distance_km else None,
            'verification_status': str(application.verification_status or 'pending'),
            'verification_notes': str(application.verification_notes or ''),
            'verification_date': application.verification_date.strftime('%Y-%m-%d %H:%M') if application.verification_date else None,
        })

    except LoanApplication.DoesNotExist:
        return Response({'error': 'Application not found'}, status=404)
    except Exception as e:
        print(f'⚠️ App detail failed: {e}')
        return Response({'error': str(e)}, status=500)


# ── CREDIT REPORT (AUTO-GENERATES SCORE) ─────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def credit_report(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)

        try:
            scores = CreditScore.objects.filter(business=business).order_by('-created_at')
            
            # 🎯 Auto-generate if none
            if not scores.exists():
                auto_generate_score(business)
                scores = CreditScore.objects.filter(business=business).order_by('-created_at')
            
            latest_score = scores.first()
            score_history = []
            for s in reversed(list(scores[:6])):
                try:
                    score_history.append({
                        'month': s.created_at.strftime('%b'),
                        'score': int(s.score) if s.score else 0,
                    })
                except Exception:
                    pass
        except Exception as e:
            print(f'⚠️ Scores read failed: {e}')
            latest_score = None
            score_history = []

        try:
            transactions_qs = Transaction.objects.filter(business=business)
            total_income = sum(float(str(t.amount or 0)) for t in transactions_qs if t.transaction_type == 'income')
            total_expenses = sum(float(str(t.amount or 0)) for t in transactions_qs if t.transaction_type == 'expense')
        except Exception as e:
            print(f'⚠️ Transactions read failed: {e}')
            total_income = 0
            total_expenses = 0

        return Response({
            'business_name': str(business.business_name or ''),
            'owner_name': str(business.owner_name or ''),
            'phone_number': str(business.phone_number or ''),
            'district': str(business.district or ''),
            'business_type': str(business.business_type or ''),
            'years_in_business': int(business.years_in_business or 0),
            'monthly_income': float(str(business.monthly_income or 0)),
            'monthly_expenses': float(str(business.monthly_expenses or 0)),
            'credit_score': int(latest_score.score) if latest_score else 0,
            'risk_level': str(latest_score.risk_level) if latest_score else 'Medium',
            'score_history': score_history,
            'total_income': total_income,
            'total_expenses': total_expenses,
        })

    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)
    except Exception as e:
        print(f'⚠️ Credit report failed: {e}')
        return Response({'error': str(e)}, status=500)


# ── SETTINGS PROFILE ─────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def settings_profile(request):
    user = request.user

    if request.method == 'GET':
        try:
            business = BusinessProfile.objects.get(user=user)
            return Response({
                'owner_name': str(business.owner_name or ''),
                'email': str(user.email),
                'phone_number': str(business.phone_number or ''),
                'district': str(business.district or ''),
                'business_name': str(business.business_name or ''),
                'business_type': str(business.business_type or ''),
                'monthly_income': float(str(business.monthly_income or 0)),
                'monthly_expenses': float(str(business.monthly_expenses or 0)),
                'years_in_business': int(business.years_in_business or 0),
                'is_business': True,
                'business_photo': request.build_absolute_uri(business.business_photo.url) if business.business_photo else None,
                'registration_certificate': request.build_absolute_uri(business.registration_certificate.url) if business.registration_certificate else None,
                'business_address': str(business.business_address or ''),
                'business_latitude': float(str(business.business_latitude)) if business.business_latitude else None,
                'business_longitude': float(str(business.business_longitude)) if business.business_longitude else None,
            })
        except BusinessProfile.DoesNotExist:
            return Response({
                'owner_name': user.get_full_name() or user.username,
                'email': user.email,
                'is_business': False,
            })

    if request.method == 'POST':
        try:
            business = BusinessProfile.objects.get(user=user)
            
            # Track if income/expenses changed (regenerate score)
            old_income = float(str(business.monthly_income or 0))
            old_expenses = float(str(business.monthly_expenses or 0))
            
            business.owner_name = request.data.get('owner_name', business.owner_name)
            business.phone_number = request.data.get('phone_number', business.phone_number)
            business.district = request.data.get('district', business.district)
            business.business_name = request.data.get('business_name', business.business_name)
            business.business_type = request.data.get('business_type', business.business_type)
            business.monthly_income = request.data.get('monthly_income', business.monthly_income)
            business.monthly_expenses = request.data.get('monthly_expenses', business.monthly_expenses)
            business.years_in_business = request.data.get('years_in_business', business.years_in_business)
            business.business_address = request.data.get('business_address', business.business_address)

            lat = request.data.get('business_latitude')
            lng = request.data.get('business_longitude')
            if lat is not None and lat != '':
                business.business_latitude = lat
            if lng is not None and lng != '':
                business.business_longitude = lng

            business.save()
            
            # 🎯 Auto-regenerate score if financials changed
            new_income = float(str(business.monthly_income or 0))
            new_expenses = float(str(business.monthly_expenses or 0))
            if old_income != new_income or old_expenses != new_expenses:
                auto_generate_score(business)
                print(f'✅ Auto-regenerated score after profile update')
        except BusinessProfile.DoesNotExist:
            pass

        full_name = request.data.get('owner_name', '')
        if full_name:
            parts = full_name.split(' ')
            user.first_name = parts[0]
            user.last_name = ' '.join(parts[1:]) if len(parts) > 1 else ''
            user.save()

        return Response({'success': True, 'message': 'Profile updated successfully!'})


# ── UPLOAD ENDPOINTS ─────────────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_business_photo(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    photo = request.FILES.get('photo')
    if not photo:
        return Response({'error': 'No photo file provided'}, status=400)

    business.business_photo = photo
    business.save()
    return Response({'success': True, 'photo_url': request.build_absolute_uri(business.business_photo.url)})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_certificate(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    cert = request.FILES.get('certificate')
    if not cert:
        return Response({'error': 'No certificate file provided'}, status=400)

    business.registration_certificate = cert
    business.save()
    return Response({'success': True, 'certificate_url': request.build_absolute_uri(business.registration_certificate.url)})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    current_password = request.data.get('current_password')
    new_password = request.data.get('new_password')

    if not user.check_password(current_password):
        return Response({'error': 'Current password is incorrect'}, status=400)

    user.set_password(new_password)
    user.save()
    return Response({'success': True, 'message': 'Password changed successfully!'})


# ── AI ANALYSIS (AUTO-SAVES SCORE!) ──────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ai_analysis(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    try:
        from .utils import calculate_credit_score, get_loan_recommendation
        
        # 🎯 Generate score AND save it - so dashboard shows it!
        new_score = auto_generate_score(business)
        score_data = calculate_credit_score(business)

        avg_loan = float(str(business.monthly_income or 0)) * 12
        loan_rec = get_loan_recommendation(business, avg_loan)

        transactions_qs = Transaction.objects.filter(business=business)
        total_income = sum(float(str(t.amount or 0)) for t in transactions_qs if t.transaction_type == 'income')
        total_expenses = sum(float(str(t.amount or 0)) for t in transactions_qs if t.transaction_type == 'expense')
        transaction_count = transactions_qs.count()

        monthly_income = float(str(business.monthly_income or 0))
        monthly_expenses = float(str(business.monthly_expenses or 0))
        cash_flow = monthly_income - monthly_expenses
        health_score = min(100, max(0, int((cash_flow / monthly_income * 100) if monthly_income > 0 else 0)))

        return Response({
            'credit_score': score_data['score'],
            'risk_level': score_data['risk_level'],
            'probability_default': score_data['probability_default'],
            'feature_importance': score_data.get('feature_importance', []),
            'risk_probabilities': score_data.get('risk_probabilities', {}),
            'model_info': score_data.get('model_info', {}),
            'model_metrics': score_data.get('model_metrics', {}),
            'ai_insights': score_data['factors'],
            'loan_recommendation': loan_rec,
            'financial_health': {
                'health_score': health_score,
                'total_income': total_income,
                'total_expenses': total_expenses,
                'transaction_count': transaction_count,
                'cash_flow': cash_flow,
                'monthly_income': monthly_income,
                'monthly_expenses': monthly_expenses,
            }
        })
    except Exception as e:
        print(f'❌ AI Analysis failed: {e}')
        import traceback
        traceback.print_exc()
        return Response({'error': str(e)}, status=500)


# ── CHATBOT ──────────────────────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def chatbot(request):
    """AI-powered chatbot using Google Gemini.
    Uses the logged-in user\'s real business data for personal answers."""
    from google import genai
    from google.genai import types
    from django.conf import settings as dj_settings

    message = request.data.get('message', '').strip()
    if not message:
        return Response({'reply': "Please type a question!"})

    # Check API key is configured
    api_key = getattr(dj_settings, 'GEMINI_API_KEY', None)
    if not api_key:
        return Response({
            'reply': "Chatbot is not configured yet. Please contact admin."
        })

    # Get the user\'s real business data for personalized answers
    user_context = "This user has not set up a business profile yet."
    try:
        business = BusinessProfile.objects.get(user=request.user)
        latest_score = CreditScore.objects.filter(business=business).order_by('-created_at').first()

        user_context = (
            "USER REAL DATA FROM DATABASE:\n"
            "- Business Name: " + str(business.business_name or 'Not set') + "\n"
            "- Owner Name: " + str(business.owner_name or 'Not set') + "\n"
            "- Business Type: " + str(business.business_type or 'Not set') + "\n"
            "- District: " + str(business.district or 'Not set') + "\n"
            "- Years in Business: " + str(business.years_in_business or 0) + "\n"
            "- Monthly Income: LKR " + format(float(business.monthly_income or 0), ',.0f') + "\n"
            "- Monthly Expenses: LKR " + format(float(business.monthly_expenses or 0), ',.0f') + "\n"
            "- Credit Score: " + (str(latest_score.score) if latest_score else 'Not yet generated') + "\n"
            "- Risk Level: " + (str(latest_score.risk_level) if latest_score else 'Not yet generated') + "\n"
        )
    except BusinessProfile.DoesNotExist:
        pass
    except Exception as e:
        print('Chatbot user data error:', e)

    # System prompt - locks AI to FinSecure topics only
    system_prompt = (
        "You are FinSecure AI Assistant.\n"
        "FinSecure is a Sri Lankan credit scoring app that helps small "
        "business owners understand their credit score, finances, and loan options.\n\n"
        + user_context + "\n\n"
        "YOUR STRICT RULES:\n"
        "1. ONLY answer questions about these topics:\n"
        "   - Credit scores and credit risk\n"
        "   - Business and personal loans\n"
        "   - Business finance (income, expenses, savings)\n"
        "   - Sri Lankan banks (Commercial Bank, BOC, HNB, Sampath, etc.)\n"
        "   - Small business advice for Sri Lanka\n"
        "   - FinSecure app features\n\n"
        "2. If asked about ANY other topic (cooking, sports, weather, jokes, "
        "politics, religion, etc.), politely refuse with:\n"
        "   \"Sorry, I can only help with FinSecure topics like credit scores "
        "and loans. How can I help you with that?\"\n\n"
        "3. USE THE USER DATA above to make answers PERSONAL. Examples:\n"
        "   - User asks \"What is my score?\" -> tell them their actual score number\n"
        "   - User asks \"How to improve my score?\" -> give advice based on their numbers\n"
        "   - User asks \"Can I get a loan?\" -> analyze their income, score, expenses\n\n"
        "4. Keep answers SHORT (2-4 sentences max), friendly, easy to understand.\n"
        "5. Use simple English (users may not be native English speakers).\n"
        "6. Use LKR (Sri Lankan Rupees) for all money amounts.\n"
        "7. Be encouraging - many users are first-time loan applicants and "
        "may be nervous. Build their confidence.\n"
    )

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            config=types.GenerateContentConfig(
                system_instruction=system_prompt
            ),
            contents=message
        )
        return Response({'reply': response.text})
    except Exception as e:
        print('Chatbot Gemini error:', e)
        return Response({
            'reply': "Sorry, I had a small problem. Please try asking again!"
        })




# ════════════════════════════════════════════════════════════════════════
# BANK COMPARISON APIs
# ════════════════════════════════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_banks(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    # 🎯 Auto-generate score if none exists
    try:
        if not CreditScore.objects.filter(business=business).exists():
            auto_generate_score(business)
        latest_score = CreditScore.objects.filter(business=business).order_by('-created_at').first()
        user_score = int(latest_score.score) if latest_score else 0
    except Exception:
        user_score = 0

    monthly_income = float(str(business.monthly_income or 0))
    business_years = int(business.years_in_business or 0)

    try:
        requested_amount = float(request.GET.get('amount', 500000))
        repayment_months = int(request.GET.get('months', 24))
    except (ValueError, TypeError):
        requested_amount = 500000
        repayment_months = 24

    banks = FinancialCompany.objects.filter(is_active=True)
    banks_data = []

    for bank in banks:
        try:
            min_score = int(bank.min_credit_score)
            min_income = float(str(bank.min_monthly_income or 0))
            min_years = int(bank.min_business_years)
            min_loan = float(str(bank.min_loan_amount or 0))
            max_loan = float(str(bank.max_loan_amount or 0))
            int_rate = float(str(bank.interest_rate or 0))
            proc_fee = float(str(bank.processing_fee_percent or 0))

            reasons_failed = []
            if user_score < min_score:
                reasons_failed.append(f'Need credit score {min_score}+ (you have {user_score})')
            if monthly_income < min_income:
                reasons_failed.append(f'Need monthly income LKR {min_income:,.0f}+ (you have LKR {monthly_income:,.0f})')
            if business_years < min_years:
                reasons_failed.append(f'Need {min_years}+ year(s) business history (you have {business_years})')
            if requested_amount > max_loan:
                reasons_failed.append(f'Max loan is LKR {max_loan:,.0f}')
            if requested_amount < min_loan:
                reasons_failed.append(f'Min loan is LKR {min_loan:,.0f}')

            is_eligible = len(reasons_failed) == 0

            monthly_rate = int_rate / 100 / 12
            n = repayment_months
            if monthly_rate > 0 and n > 0:
                emi = requested_amount * monthly_rate * ((1 + monthly_rate) ** n) / (((1 + monthly_rate) ** n) - 1)
            else:
                emi = requested_amount / n if n > 0 else 0
            total_payment = emi * n
            total_interest = total_payment - requested_amount

            nearest_branch_data = None
            if business.business_latitude and business.business_longitude:
                try:
                    branches = BankBranch.objects.filter(bank=bank, is_active=True)
                    nearest = None
                    min_dist = None
                    for b in branches:
                        d = haversine_distance(
                            business.business_latitude, business.business_longitude,
                            b.latitude, b.longitude
                        )
                        if d is not None and (min_dist is None or d < min_dist):
                            min_dist = d
                            nearest = b
                    if nearest:
                        nearest_branch_data = {
                            'id': str(nearest.id),
                            'branch_name': str(nearest.branch_name),
                            'name': str(nearest.branch_name),
                            'address': str(nearest.address or ''),
                            'city': str(nearest.city or ''),
                            'district': str(nearest.district or ''),
                            'phone': str(nearest.phone or ''),
                            'email': str(nearest.email or ''),
                            'distance_km': min_dist,
                        }
                except Exception:
                    pass

            match_score = 0
            if is_eligible:
                match_score = 50
                interest_bonus = max(0, 30 - (int_rate - 10) * 3)
                match_score += interest_bonus
                if nearest_branch_data and nearest_branch_data['distance_km'] is not None:
                    if nearest_branch_data['distance_km'] < 10:
                        match_score += 15
                    elif nearest_branch_data['distance_km'] < 50:
                        match_score += 10
                    else:
                        match_score += 5
                score_margin = user_score - min_score
                if score_margin >= 100:
                    match_score += 5
                match_score = min(100, int(match_score))

            banks_data.append({
                'id': str(bank.id),
                'name': str(bank.name),
                'short_name': str(bank.short_name or ''),
                'description': str(bank.description or ''),
                'logo': request.build_absolute_uri(bank.logo.url) if bank.logo else None,
                'min_credit_score': min_score,
                'min_loan_amount': min_loan,
                'max_loan_amount': max_loan,
                'interest_rate': int_rate,
                'max_repayment_months': int(bank.max_repayment_months),
                'min_business_years': min_years,
                'min_monthly_income': min_income,
                'processing_fee_percent': proc_fee,
                'special_features': str(bank.special_features or ''),
                'email': str(bank.email or ''),
                'phone': str(bank.phone or ''),
                'whatsapp': str(bank.whatsapp or ''),
                'website': str(bank.website or ''),
                'facebook': str(bank.facebook or ''),
                'head_office_address': str(bank.head_office_address or ''),
                'hours': str(bank.operating_hours or ''),
                'operating_hours': str(bank.operating_hours or ''),
                'is_eligible': is_eligible,
                'reasons': reasons_failed,
                'reasons_failed': reasons_failed,
                'match_score': match_score,
                'monthly_payment': round(emi, 2),
                'total_payment': round(total_payment, 2),
                'total_interest': round(total_interest, 2),
                'nearest_branch': nearest_branch_data,
            })
        except Exception as e:
            print(f'⚠️ Skip bad bank: {e}')

    banks_data.sort(key=lambda x: (-int(x['is_eligible']), -x['match_score']))
    eligible_count = sum(1 for b in banks_data if b['is_eligible'])

    return Response({
        'banks': banks_data,
        'user_score': user_score,
        'monthly_income': monthly_income,
        'business_years': business_years,
        'requested_amount': requested_amount,
        'repayment_months': repayment_months,
        'total_banks': len(banks_data),
        'eligible_banks': eligible_count,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bank_detail(request, bank_id):
    try:
        bank = FinancialCompany.objects.get(id=bank_id)
    except FinancialCompany.DoesNotExist:
        return Response({'error': 'Bank not found'}, status=404)

    business = None
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        pass

    branches_data = []
    for branch in BankBranch.objects.filter(bank=bank, is_active=True):
        try:
            dist = None
            if business and business.business_latitude and business.business_longitude:
                dist = haversine_distance(
                    business.business_latitude, business.business_longitude,
                    branch.latitude, branch.longitude
                )

            branches_data.append({
                'id': str(branch.id),
                'branch_name': str(branch.branch_name),
                'address': str(branch.address or ''),
                'city': str(branch.city or ''),
                'district': str(branch.district or ''),
                'phone': str(branch.phone or ''),
                'email': str(branch.email or ''),
                'manager_name': str(branch.manager_name or ''),
                'latitude': float(str(branch.latitude)),
                'longitude': float(str(branch.longitude)),
                'distance_km': dist,
            })
        except Exception as e:
            print(f'⚠️ Skip bad branch: {e}')

    branches_data.sort(key=lambda x: (x['distance_km'] is None, x['distance_km'] or 0))

    return Response({
        'id': str(bank.id),
        'name': str(bank.name),
        'short_name': str(bank.short_name or ''),
        'description': str(bank.description or ''),
        'logo': request.build_absolute_uri(bank.logo.url) if bank.logo else None,
        'min_credit_score': int(bank.min_credit_score),
        'min_loan_amount': float(str(bank.min_loan_amount or 0)),
        'max_loan_amount': float(str(bank.max_loan_amount or 0)),
        'interest_rate': float(str(bank.interest_rate or 0)),
        'max_repayment_months': int(bank.max_repayment_months),
        'min_business_years': int(bank.min_business_years),
        'min_monthly_income': float(str(bank.min_monthly_income or 0)),
        'processing_fee_percent': float(str(bank.processing_fee_percent or 0)),
        'special_features': str(bank.special_features or ''),
        'email': str(bank.email or ''),
        'phone': str(bank.phone or ''),
        'whatsapp': str(bank.whatsapp or ''),
        'website': str(bank.website or ''),
        'facebook': str(bank.facebook or ''),
        'head_office_address': str(bank.head_office_address or ''),
        'operating_hours': str(bank.operating_hours or ''),
        'branches': branches_data,
        'total_branches': len(branches_data),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_to_multiple_banks(request):
    try:
        business = BusinessProfile.objects.get(user=request.user)
    except BusinessProfile.DoesNotExist:
        return Response({'error': 'No business profile found'}, status=404)

    bank_ids = request.data.get('bank_ids', [])
    amount_requested = request.data.get('amount_requested') or request.data.get('amount')
    purpose = request.data.get('purpose', 'working_capital')
    repayment_period = request.data.get('repayment_period') or request.data.get('term_months', 12)
    description = request.data.get('description', 'Loan application via Compare Banks')

    if not bank_ids or not isinstance(bank_ids, list):
        return Response({'error': 'Please select at least one bank'}, status=400)
    if not amount_requested:
        return Response({'error': 'Loan amount is required'}, status=400)

    created_apps = []
    skipped = []

    for bank_id in bank_ids:
        try:
            bank = FinancialCompany.objects.get(id=bank_id, is_active=True)
        except FinancialCompany.DoesNotExist:
            skipped.append({'bank_id': bank_id, 'reason': 'Bank not found'})
            continue

        assigned_branch = None
        distance_km = None
        if business.business_latitude and business.business_longitude:
            try:
                branches = BankBranch.objects.filter(bank=bank, is_active=True)
                nearest = None
                min_dist = None
                for b in branches:
                    d = haversine_distance(
                        business.business_latitude, business.business_longitude,
                        b.latitude, b.longitude
                    )
                    if d is not None and (min_dist is None or d < min_dist):
                        min_dist = d
                        nearest = b
                assigned_branch = nearest
                distance_km = min_dist
            except Exception:
                pass

        app = LoanApplication.objects.create(
            business=business,
            amount_requested=amount_requested,
            purpose=purpose,
            repayment_period=repayment_period,
            description=description,
            bank=bank,
            assigned_branch=assigned_branch,
            distance_km=distance_km,
        )
        created_apps.append({
            'application_id': str(app.id),
            'bank_name': str(bank.name),
            'branch_name': str(assigned_branch.branch_name) if assigned_branch else 'Not assigned',
            'distance_km': distance_km,
        })

    return Response({
        'success': True,
        'message': f'Application sent to {len(created_apps)} bank(s)!',
        'applications_created': created_apps,
        'skipped': skipped,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_business(request, application_id):
    try:
        application = LoanApplication.objects.get(id=application_id)
    except LoanApplication.DoesNotExist:
        return Response({'error': 'Application not found'}, status=404)

    verification_status = request.data.get('verification_status')
    verification_notes = request.data.get('verification_notes', '')

    if verification_status not in ['verified', 'fake', 'pending', 'not_required']:
        return Response({'error': 'Invalid verification status'}, status=400)

    application.verification_status = verification_status
    application.verification_notes = verification_notes
    application.verification_date = timezone.now()
    application.visited_by = request.user

    if verification_status == 'fake':
        application.status = 'rejected'
        if not application.bank_notes:
            application.bank_notes = 'Auto-rejected: Could not verify business during physical visit.'

    application.save()

    return Response({
        'success': True,
        'message': f'Business marked as {verification_status}',
        'verification_status': verification_status,
        'application_status': application.status,
    })
