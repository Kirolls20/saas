from django.shortcuts import render
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny

from .models import BusinessType
from .serializers  import BusinessTypeSerializer

class BusinessTypeListView(ListAPIView):
    serializer_class = BusinessTypeSerializer
    permission_classes = [AllowAny]
    def get_queryset(self):
        return BusinessType.objects.all()