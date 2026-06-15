from django.urls import path
from . import views

app_name = 'public_schema'

urlpatterns = [
    path('business-types/', views.BusinessTypeListView.as_view(), name='business-type-list'),
    path('countries/', views.CountryListView.as_view(), name='country-list'),
    path('units-of-measure/', views.UnitOfMeasureListView.as_view(), name='unit-of-measure-list'),
    path('categories/', views.GlobalCategoryListView.as_view(), name='category-list'),
]
