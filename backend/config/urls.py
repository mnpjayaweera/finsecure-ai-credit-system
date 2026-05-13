from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # Django admin panel
    path('admin/', admin.site.urls),
    
    # JWT token refresh endpoint
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # All API endpoints from api/urls.py
    path('api/', include('api.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
