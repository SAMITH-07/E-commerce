import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/20/solid';

interface BreadcrumbItem {
  name: string;
  href?: string;
  current?: boolean;
}

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const pathnames = location.pathname.split('/').filter((x) => x);
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Home', href: '/' }
    ];

    pathnames.forEach((name, index) => {
      const href = '/' + pathnames.slice(0, index + 1).join('/');
      const isLast = index === pathnames.length - 1;
      
      // Format the name to be more readable
      const formattedName = name
        .replace(/-/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
      
      // Handle special cases
      let displayName = formattedName;
      if (name === 'admin') displayName = 'Admin Dashboard';
      if (name === 'seller') displayName = 'Seller Dashboard';
      if (name === 'cart') displayName = 'Shopping Cart';
      if (name === 'checkout') displayName = 'Checkout';
      if (name === 'profile') displayName = 'My Profile';
      if (name === 'orders') displayName = 'My Orders';
      
      breadcrumbs.push({
        name: displayName,
        href: isLast ? undefined : href,
        current: isLast
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  if (breadcrumbs.length <= 1) return null;

  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {breadcrumbs.map((breadcrumb, index) => (
          <li key={index} className="flex items-center">
            {index === 0 ? (
              <Link to={breadcrumb.href!} className="text-gray-400 hover:text-gray-500">
                <HomeIcon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                <span className="sr-only">{breadcrumb.name}</span>
              </Link>
            ) : (
              <>
                <ChevronRightIcon
                  className="h-5 w-5 flex-shrink-0 text-gray-400"
                  aria-hidden="true"
                />
                {breadcrumb.current ? (
                  <span className="ml-2 text-sm font-medium text-gray-500">
                    {breadcrumb.name}
                  </span>
                ) : (
                  <Link
                    to={breadcrumb.href!}
                    className="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700"
                  >
                    {breadcrumb.name}
                  </Link>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
