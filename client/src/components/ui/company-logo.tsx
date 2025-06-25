import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface CompanyLogoProps {
  companyName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  fallbackToInitials?: boolean;
}

// Company logo lookup service
const getCompanyLogo = async (companyName: string): Promise<string | null> => {
  try {
    // Use a free logo API service like Clearbit or similar
    const domain = await getCompanyDomain(companyName);
    if (domain) {
      const logoUrl = `https://logo.clearbit.com/${domain}`;
      
      // Test if the logo exists
      const response = await fetch(logoUrl, { method: 'HEAD' });
      if (response.ok) {
        return logoUrl;
      }
    }
    
    // Fallback to a generic company logo service
    const encodedName = encodeURIComponent(companyName);
    const fallbackUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=f0f0f0&color=666&size=128&format=png`;
    return fallbackUrl;
  } catch (error) {
    console.error('Error fetching company logo:', error);
    return null;
  }
};

// Simple domain extraction for common companies
const getCompanyDomain = async (companyName: string): Promise<string | null> => {
  const name = companyName.toLowerCase();
  
  // Common company domain mappings
  const domainMap: Record<string, string> = {
    'google': 'google.com',
    'microsoft': 'microsoft.com',
    'apple': 'apple.com',
    'amazon': 'amazon.com',
    'facebook': 'facebook.com',
    'meta': 'meta.com',
    'netflix': 'netflix.com',
    'spotify': 'spotify.com',
    'uber': 'uber.com',
    'airbnb': 'airbnb.com',
    'tesla': 'tesla.com',
    'nvidia': 'nvidia.com',
    'adobe': 'adobe.com',
    'salesforce': 'salesforce.com',
    'oracle': 'oracle.com',
    'ibm': 'ibm.com',
    'intel': 'intel.com',
    'cisco': 'cisco.com',
    'cox architecture': 'coxarchitecture.com.au',
    'veris': 'veris.com.au',
  };
  
  // Check direct matches first
  for (const [key, domain] of Object.entries(domainMap)) {
    if (name.includes(key)) {
      return domain;
    }
  }
  
  // Try to construct domain from company name
  const cleanName = name
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '')
    .toLowerCase();
  
  return `${cleanName}.com`;
};

const CompanyLogo: React.FC<CompanyLogoProps> = ({ 
  companyName, 
  size = 'md', 
  className,
  fallbackToInitials = true 
}) => {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };
  
  useEffect(() => {
    const loadLogo = async () => {
      setIsLoading(true);
      setError(false);
      
      try {
        const url = await getCompanyLogo(companyName);
        setLogoUrl(url);
      } catch (err) {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (companyName) {
      loadLogo();
    }
  }, [companyName]);
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  
  if (isLoading) {
    return (
      <div className={cn(
        'rounded-md bg-gray-200 animate-pulse',
        sizeClasses[size],
        className
      )} />
    );
  }
  
  if (error || !logoUrl) {
    if (fallbackToInitials) {
      return (
        <div className={cn(
          'rounded-md bg-gray-100 border flex items-center justify-center text-gray-600 font-medium text-sm',
          sizeClasses[size],
          className
        )}>
          {getInitials(companyName)}
        </div>
      );
    }
    return null;
  }
  
  return (
    <img
      src={logoUrl}
      alt={`${companyName} logo`}
      className={cn(
        'rounded-md object-contain bg-white border',
        sizeClasses[size],
        className
      )}
      onError={() => setError(true)}
    />
  );
};

export default CompanyLogo;