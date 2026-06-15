from django.core.management.base import BaseCommand
from apps.public_schema.models import BusinessType, UnitOfMeasure, GlobalCategory, Country
from apps.users.models import Role, Permission


class Command(BaseCommand):
    help = 'Seed initial data for the application'

    def handle(self, *args, **options):
        self.stdout.write('Seeding data...')

        # Seed business types
        business_types = [
            {'code': 'RETAIL', 'name': 'Retail', 'description': 'Retail business'},
            {'code': 'WHOLESALE', 'name': 'Wholesale', 'description': 'Wholesale business'},
            {'code': 'MANUFACTURING', 'name': 'Manufacturing', 'description': 'Manufacturing business'},
            {'code': 'SERVICES', 'name': 'Services', 'description': 'Service-based business'},
            {'code': 'RESTAURANT', 'name': 'Restaurant', 'description': 'Restaurant and food service'},
            {'code': 'PHARMACY', 'name': 'Pharmacy', 'description': 'Pharmacy and healthcare'},
            {'code': 'GROCERY', 'name': 'Grocery', 'description': 'Grocery store'},
            {'code': 'ELECTRONICS', 'name': 'Electronics', 'description': 'Electronics store'},
            {'code': 'CLOTHING', 'name': 'Clothing', 'description': 'Clothing and apparel'},
            {'code': 'OTHER', 'name': 'Other', 'description': 'Other business type'},
        ]

        for bt in business_types:
            BusinessType.objects.get_or_create(
                code=bt['code'],
                defaults={'name': bt['name'], 'description': bt['description']}
            )
        self.stdout.write(self.style.SUCCESS(f'Created {len(business_types)} business types'))

        # Seed countries
        countries = [
            {'code': 'US', 'name': 'United States', 'description': 'United States of America'},
            {'code': 'GB', 'name': 'United Kingdom', 'description': 'United Kingdom'},
            {'code': 'CA', 'name': 'Canada', 'description': 'Canada'},
            {'code': 'AU', 'name': 'Australia', 'description': 'Australia'},
            {'code': 'DE', 'name': 'Germany', 'description': 'Germany'},
            {'code': 'FR', 'name': 'France', 'description': 'France'},
            {'code': 'IN', 'name': 'India', 'description': 'India'},
            {'code': 'BR', 'name': 'Brazil', 'description': 'Brazil'},
            {'code': 'NG', 'name': 'Nigeria', 'description': 'Nigeria'},
            {'code': 'EG', 'name': 'Egypt', 'description': 'Egypt'},
            {'code': 'SA', 'name': 'Saudi Arabia', 'description': 'Saudi Arabia'},
            {'code': 'AE', 'name': 'United Arab Emirates', 'description': 'United Arab Emirates'},
        ]

        for c in countries:
            Country.objects.get_or_create(
                code=c['code'],
                defaults={'name': c['name'], 'description': c['description']}
            )
        self.stdout.write(self.style.SUCCESS(f'Created {len(countries)} countries'))

        # Seed units of measure
        units = [
            {'code': 'PCS', 'name': 'Pieces', 'description': 'Individual pieces'},
            {'code': 'KG', 'name': 'Kilogram', 'description': 'Weight in kilograms'},
            {'code': 'G', 'name': 'Gram', 'description': 'Weight in grams'},
            {'code': 'L', 'name': 'Liter', 'description': 'Volume in liters'},
            {'code': 'ML', 'name': 'Milliliter', 'description': 'Volume in milliliters'},
            {'code': 'M', 'name': 'Meter', 'description': 'Length in meters'},
            {'code': 'CM', 'name': 'Centimeter', 'description': 'Length in centimeters'},
            {'code': 'BOX', 'name': 'Box', 'description': 'Box packaging'},
            {'code': 'PACK', 'name': 'Pack', 'description': 'Pack packaging'},
            {'code': 'DOZEN', 'name': 'Dozen', 'description': '12 pieces'},
        ]

        for u in units:
            UnitOfMeasure.objects.get_or_create(
                code=u['code'],
                defaults={'name': u['name'], 'description': u['description']}
            )
        self.stdout.write(self.style.SUCCESS(f'Created {len(units)} units of measure'))

        # Seed global categories
        categories = [
            {'code': 'ELECTRONICS', 'name': 'Electronics', 'description': 'Electronic devices and accessories'},
            {'code': 'CLOTHING', 'name': 'Clothing', 'description': 'Apparel and fashion'},
            {'code': 'FOOD', 'name': 'Food & Beverages', 'description': 'Food and beverage products'},
            {'code': 'HEALTH', 'name': 'Health & Beauty', 'description': 'Health and beauty products'},
            {'code': 'HOME', 'name': 'Home & Garden', 'description': 'Home and garden products'},
            {'code': 'SPORTS', 'name': 'Sports & Outdoors', 'description': 'Sports and outdoor equipment'},
            {'code': 'TOYS', 'name': 'Toys & Games', 'description': 'Toys and games'},
            {'code': 'BOOKS', 'name': 'Books & Media', 'description': 'Books, music, and media'},
            {'code': 'AUTOMOTIVE', 'name': 'Automotive', 'description': 'Automotive parts and accessories'},
            {'code': 'OTHER', 'name': 'Other', 'description': 'Other categories'},
        ]

        for cat in categories:
            GlobalCategory.objects.get_or_create(
                code=cat['code'],
                defaults={'name': cat['name'], 'description': cat['description']}
            )
        self.stdout.write(self.style.SUCCESS(f'Created {len(categories)} global categories'))

        # Seed roles
        roles = [
            {'code': 'TENANT_ADMIN', 'name': 'Tenant Administrator', 'description': 'Full access to tenant resources'},
            {'code': 'BRANCH_MANAGER', 'name': 'Branch Manager', 'description': 'Manage branch operations'},
            {'code': 'CASHIER', 'name': 'Cashier', 'description': 'Process sales and payments'},
            {'code': 'INVENTORY_MANAGER', 'name': 'Inventory Manager', 'description': 'Manage inventory and stock'},
            {'code': 'ACCOUNTANT', 'name': 'Accountant', 'description': 'View financial reports'},
            {'code': 'VIEWER', 'name': 'Viewer', 'description': 'Read-only access'},
        ]

        for r in roles:
            Role.objects.get_or_create(
                code=r['code'],
                defaults={'name': r['name'], 'description': r['description']}
            )
        self.stdout.write(self.style.SUCCESS(f'Created {len(roles)} roles'))

        # Seed permissions
        permissions = [
            # Inventory
            {'codename': 'inventory.view_item', 'name': 'View Inventory Items', 'module': 'inventory'},
            {'codename': 'inventory.add_item', 'name': 'Add Inventory Items', 'module': 'inventory'},
            {'codename': 'inventory.change_item', 'name': 'Edit Inventory Items', 'module': 'inventory'},
            {'codename': 'inventory.delete_item', 'name': 'Delete Inventory Items', 'module': 'inventory'},

            # Sales
            {'codename': 'sales.view_sale', 'name': 'View Sales', 'module': 'sales'},
            {'codename': 'sales.add_sale', 'name': 'Create Sales', 'module': 'sales'},
            {'codename': 'sales.change_sale', 'name': 'Edit Sales', 'module': 'sales'},
            {'codename': 'sales.delete_sale', 'name': 'Delete Sales', 'module': 'sales'},

            # POS
            {'codename': 'pos.process_sale', 'name': 'Process POS Sales', 'module': 'pos'},
            {'codename': 'pos.view_receipt', 'name': 'View Receipts', 'module': 'pos'},

            # Users
            {'codename': 'users.view_user', 'name': 'View Users', 'module': 'users'},
            {'codename': 'users.add_user', 'name': 'Add Users', 'module': 'users'},
            {'codename': 'users.change_user', 'name': 'Edit Users', 'module': 'users'},
            {'codename': 'users.delete_user', 'name': 'Delete Users', 'module': 'users'},

            # Reports
            {'codename': 'reports.view_sales', 'name': 'View Sales Reports', 'module': 'reports'},
            {'codename': 'reports.view_inventory', 'name': 'View Inventory Reports', 'module': 'reports'},
            {'codename': 'reports.view_financial', 'name': 'View Financial Reports', 'module': 'reports'},

            # Settings
            {'codename': 'settings.view', 'name': 'View Settings', 'module': 'settings'},
            {'codename': 'settings.change', 'name': 'Change Settings', 'module': 'settings'},
        ]

        for p in permissions:
            Permission.objects.get_or_create(
                codename=p['codename'],
                defaults={'name': p['name'], 'module': p['module']}
            )
        self.stdout.write(self.style.SUCCESS(f'Created {len(permissions)} permissions'))

        self.stdout.write(self.style.SUCCESS('Data seeding completed!'))
