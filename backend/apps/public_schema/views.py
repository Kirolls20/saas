from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import BusinessType, UnitOfMeasure, GlobalCategory, Country
from .serializers import (
    BusinessTypeSerializer,
    UnitOfMeasureSerializer,
    GlobalCategorySerializer,
    CountrySerializer,
)


class BusinessTypeListView(APIView):
    """List all active business types."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        business_types = BusinessType.objects.filter(is_active=True)
        serializer = BusinessTypeSerializer(business_types, many=True)
        return Response(serializer.data)


class CountryListView(APIView):
    """List all active countries."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        countries = Country.objects.filter(is_active=True)
        serializer = CountrySerializer(countries, many=True)
        return Response(serializer.data)


class UnitOfMeasureListView(APIView):
    """List all active units of measure."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        units = UnitOfMeasure.objects.filter(is_active=True)
        serializer = UnitOfMeasureSerializer(units, many=True)
        return Response(serializer.data)


class GlobalCategoryListView(APIView):
    """List all active global categories."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        categories = GlobalCategory.objects.filter(is_active=True)
        serializer = GlobalCategorySerializer(categories, many=True)
        return Response(serializer.data)
