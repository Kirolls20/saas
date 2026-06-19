class TenantMiddleware:
    """
    Extract tenant from JWT access token and attach to request.tenant.

    The JWT payload includes 'tenant_id' (set during login).
    This middleware loads the Tenant instance and sets it on the request
    so downstream views and permissions can access request.tenant.
    """

    EXEMPT_PATHS = [
        '/admin/',
        '/api/health/',
        '/api-auth/',
        '/api/token/',
        '/api/public/',
    ]

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request.tenant = None

        # Skip tenant resolution for exempt paths
        path = request.path
        if any(path.startswith(exempt) for exempt in self.EXEMPT_PATHS):
            return self.get_response(request)

        # Skip if user is not authenticated
        if not hasattr(request, 'user') or not request.user.is_authenticated:
            return self.get_response(request)

        # Get tenant from the user object (set by JWT auth or Django auth)
        tenant = getattr(request.user, 'tenant', None)
        if tenant:
            request.tenant = tenant

        return self.get_response(request)
