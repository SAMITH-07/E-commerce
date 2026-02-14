import React, { useState, useEffect } from 'react';
import { FunnelIcon, XMarkIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

interface FilterOption {
  id: string;
  name: string;
  count?: number;
}

interface FilterSection {
  id: string;
  name: string;
  type: 'checkbox' | 'radio' | 'range';
  options?: FilterOption[];
  min?: number;
  max?: number;
  unit?: string;
}

interface ProductFiltersProps {
  onFiltersChange: (filters: any) => void;
  initialFilters?: any;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({ onFiltersChange, initialFilters = {} }) => {
  const [filters, setFilters] = useState(initialFilters);
  const [expandedSections, setExpandedSections] = useState<string[]>(['category', 'price']);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const filterSections: FilterSection[] = [
    {
      id: 'category',
      name: 'Category',
      type: 'checkbox',
      options: [
        { id: 'electronics', name: 'Electronics', count: 245 },
        { id: 'clothing', name: 'Clothing', count: 189 },
        { id: 'home', name: 'Home & Garden', count: 156 },
        { id: 'sports', name: 'Sports & Outdoors', count: 98 },
        { id: 'books', name: 'Books', count: 234 },
        { id: 'toys', name: 'Toys & Games', count: 67 },
      ]
    },
    {
      id: 'price',
      name: 'Price Range',
      type: 'range',
      min: 0,
      max: 1000,
      unit: '$'
    },
    {
      id: 'brand',
      name: 'Brand',
      type: 'checkbox',
      options: [
        { id: 'apple', name: 'Apple', count: 45 },
        { id: 'samsung', name: 'Samsung', count: 38 },
        { id: 'nike', name: 'Nike', count: 67 },
        { id: 'adidas', name: 'Adidas', count: 52 },
        { id: 'sony', name: 'Sony', count: 29 },
      ]
    },
    {
      id: 'rating',
      name: 'Customer Rating',
      type: 'radio',
      options: [
        { id: '4', name: '4★ & up' },
        { id: '3', name: '3★ & up' },
        { id: '2', name: '2★ & up' },
        { id: '1', name: '1★ & up' },
      ]
    },
    {
      id: 'availability',
      name: 'Availability',
      type: 'checkbox',
      options: [
        { id: 'in-stock', name: 'In Stock', count: 890 },
        { id: 'out-of-stock', name: 'Out of Stock', count: 45 },
      ]
    }
  ];

  useEffect(() => {
    onFiltersChange(filters);
  }, [filters]);

  const handleCheckboxChange = (sectionId: string, optionId: string, checked: boolean) => {
    setFilters((prev: any) => {
      const currentValues = prev[sectionId] || [];
      const newValues = checked
        ? [...currentValues, optionId]
        : currentValues.filter((id: string) => id !== optionId);
      
      return {
        ...prev,
        [sectionId]: newValues
      };
    });
  };

  const handleRadioChange = (sectionId: string, optionId: string) => {
    setFilters((prev: any) => ({
      ...prev,
      [sectionId]: optionId
    }));
  };

  const handleRangeChange = (sectionId: string, value: [number, number]) => {
    setFilters((prev: any) => ({
      ...prev,
      [sectionId]: value
    }));
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const clearFilters = () => {
    setFilters({});
  };

  const getActiveFilterCount = () => {
    return Object.values(filters).filter(value => 
      Array.isArray(value) ? value.length > 0 : value !== undefined
    ).length;
  };

  const renderFilterSection = (section: FilterSection) => {
    const isExpanded = expandedSections.includes(section.id);
    const currentValues = filters[section.id];

    return (
      <div key={section.id} className="border-b border-gray-200 pb-4">
        <button
          onClick={() => toggleSection(section.id)}
          className="flex w-full items-center justify-between py-3 text-left"
        >
          <h3 className="text-sm font-medium text-gray-900">{section.name}</h3>
          {isExpanded ? (
            <ChevronUpIcon className="h-5 w-5 text-gray-400" />
          ) : (
            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
          )}
        </button>

        {isExpanded && (
          <div className="space-y-3">
            {section.type === 'checkbox' && section.options?.map(option => (
              <label key={option.id} className="flex items-center">
                <input
                  type="checkbox"
                  checked={Array.isArray(currentValues) && currentValues.includes(option.id)}
                  onChange={(e) => handleCheckboxChange(section.id, option.id, e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">
                  {option.name}
                  {option.count && (
                    <span className="text-gray-400"> ({option.count})</span>
                  )}
                </span>
              </label>
            ))}

            {section.type === 'radio' && section.options?.map(option => (
              <label key={option.id} className="flex items-center">
                <input
                  type="radio"
                  name={section.id}
                  checked={currentValues === option.id}
                  onChange={() => handleRadioChange(section.id, option.id)}
                  className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{option.name}</span>
              </label>
            ))}

            {section.type === 'range' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">
                    {section.unit}{section.min} - {section.unit}{section.max}
                  </span>
                  {Array.isArray(currentValues) && (
                    <span className="text-sm font-medium text-blue-600">
                      {section.unit}{currentValues[0]} - {section.unit}{currentValues[1]}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <input
                    type="range"
                    min={section.min}
                    max={section.max}
                    value={Array.isArray(currentValues) ? currentValues[0] : section.min}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      handleRangeChange(section.id, [value, Array.isArray(currentValues) ? currentValues[1] : section.max!]);
                    }}
                    className="w-full"
                  />
                  <input
                    type="range"
                    min={section.min}
                    max={section.max}
                    value={Array.isArray(currentValues) ? currentValues[1] : section.max}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      handleRangeChange(section.id, [Array.isArray(currentValues) ? currentValues[0] : section.min!, value]);
                    }}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="lg:hidden">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="flex items-center space-x-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          <FunnelIcon className="h-5 w-5" />
          <span>Filters</span>
          {getActiveFilterCount() > 0 && (
            <span className="rounded-full bg-blue-600 px-2 py-1 text-xs font-medium text-white">
              {getActiveFilterCount()}
            </span>
          )}
        </button>
      </div>

      {/* Desktop Filters */}
      <div className="hidden lg:block">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">Filters</h2>
          {getActiveFilterCount() > 0 && (
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear all
            </button>
          )}
        </div>
        
        <div className="mt-4 space-y-6">
          {filterSections.map(renderFilterSection)}
        </div>
      </div>

      {/* Mobile Filter Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setIsMobileOpen(false)} />
          <div className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-medium text-gray-900">Filters</h2>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-500"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-6">
                {filterSections.map(renderFilterSection)}
              </div>
            </div>
            
            <div className="border-t p-4">
              <div className="flex space-x-3">
                <button
                  onClick={clearFilters}
                  className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                >
                  Clear all
                </button>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="flex-1 rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                >
                  Apply filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductFilters;
