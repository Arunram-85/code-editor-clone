from django.contrib import admin
from django.urls import path
from api.views import run_code

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/run/', run_code),
]