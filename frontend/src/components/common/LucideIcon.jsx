import React from 'react';
import * as LucideIcons from 'lucide-react';

const LucideIcon = ({ name, className = "" }) => {
    const iconName = name
        .split('-')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
    
    const Icon = LucideIcons[iconName];
    
    if (!Icon) return null;

    return <Icon className={className} />;
};

export default LucideIcon;
