from django.urls import path
from .views import CountryListView, CountryCreateView

urlpatterns = [
    path("countries/", CountryListView.as_view(), name="country-list"),   
    path("countries/create/", CountryCreateView.as_view(), name="country-create"),
]
