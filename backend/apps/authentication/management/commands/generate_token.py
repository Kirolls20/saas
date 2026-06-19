from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from apps.authentication.models import ProvisioningToken


class Command(BaseCommand):
    help = 'Generate provisioning tokens for tenant registration'

    def add_arguments(self, parser):
        parser.add_argument(
            '--count',
            type=int,
            default=1,
            help='Number of tokens to generate (default: 1)',
        )
        parser.add_argument(
            '--note',
            type=str,
            default='',
            help='Optional note for the token (e.g. "For Acme Corp")',
        )
        parser.add_argument(
            '--expires-in-hours',
            type=int,
            default=None,
            help='Token expiration in hours (default: no expiration)',
        )

    def handle(self, *args, **options):
        count = options['count']
        note = options['note']
        expires_in_hours = options['expires_in_hours']

        expires_at = None
        if expires_in_hours:
            expires_at = timezone.now() + timedelta(hours=expires_in_hours)

        tokens = []
        for _ in range(count):
            pt = ProvisioningToken.objects.create(
                note=note,
                expires_at=expires_at,
            )
            tokens.append(pt)

        self.stdout.write(
            self.style.SUCCESS(f'Successfully generated {count} provisioning token(s):')
        )
        for pt in tokens:
            self.stdout.write(f'  {pt.token}')
            if pt.note:
                self.stdout.write(f'    Note: {pt.note}')
            if pt.expires_at:
                self.stdout.write(f'    Expires: {pt.expires_at}')
        self.stdout.write('')
        self.stdout.write('Share these tokens with clients to register their tenants.')
