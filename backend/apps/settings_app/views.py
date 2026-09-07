from django.shortcuts import render
from rest_framework.generics import ListAPIView, CreateAPIView
from rest_framework.permissions import AllowAny
from .models import Country
from .serializers  import CountrySerializer
# Create your views here.

class CountryListView(ListAPIView):
    serializer_class = CountrySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Country.objects.all()


class CountryCreateView(CreateAPIView):
    serializer_class = CountrySerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        serializer.save()