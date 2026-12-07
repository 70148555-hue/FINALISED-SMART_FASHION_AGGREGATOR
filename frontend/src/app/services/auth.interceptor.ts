
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const token =
    typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem('stylehub-access-token')
      : null;

  if (token && req.url.startsWith('http://localhost:5051')) {

    const authenticatedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(authenticatedRequest);
  }

  return next(req);
};
