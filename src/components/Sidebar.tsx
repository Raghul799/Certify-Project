import { 
  LayoutDashboard, 
  Upload, 
  History, 
  Users, 
  Settings, 
  FileText,
  BarChart3,
  Shield,
  Building
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate, useLocation } from 'react-router-dom';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userRole?: 'student' | 'university' | 'employer' | 'admin';
}

export function Sidebar({ activeTab, onTabChange, userRole = 'student' }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      roles: ['student', 'university', 'employer', 'admin']
    },
    {
      id: 'upload',
      label: 'Upload Certificate',
      icon: Upload,
      path: '/upload',
      roles: ['student', 'university']
    },
    {
      id: 'history',
      label: 'History',
      icon: History,
      path: '/history',
      roles: ['student', 'university', 'employer']
    },
    {
      id: 'verify',
      label: 'Verify Certificate',
      icon: Shield,
      path: '/upload',
      roles: ['employer', 'university']
    },
    {
      id: 'institutions',
      label: 'Institutions',
      icon: Building,
      path: '/admin',
      roles: ['admin', 'employer']
    },
    {
      id: 'users',
      label: 'User Management',
      icon: Users,
      path: '/admin',
      roles: ['admin', 'university']
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      path: '/admin',
      roles: ['admin', 'university'],
      badge: 'Pro'
    },
    {
      id: 'reports',
      label: 'Fraud Reports',
      icon: FileText,
      path: '/admin',
      roles: ['admin'],
      badge: '12'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      path: '/dashboard',
      roles: ['student', 'university', 'employer', 'admin']
    }
  ];

  const visibleItems = menuItems.filter(item => 
    item.roles.includes(userRole)
  );

  const handleNavigation = (item: any) => {
    onTabChange(item.id);
    navigate(item.path);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-card">
      <div className="flex-1 space-y-1 p-4">
        {visibleItems.map((item) => (
          <Button
            key={item.id}
            variant={isActive(item.path) ? "default" : "ghost"}
            className={cn(
              "w-full justify-start transition-smooth hover:shadow-soft",
              isActive(item.path) && "gradient-primary text-white shadow-medium"
            )}
            onClick={() => handleNavigation(item)}
          >
            <item.icon className="mr-3 h-4 w-4" />
            {item.label}
            {item.badge && (
              <Badge 
                variant="secondary" 
                className="ml-auto status-verified text-xs"
              >
                {item.badge}
              </Badge>
            )}
          </Button>
        ))}
      </div>

      {/* Bottom Section */}
      <div className="border-t border-border p-4">
        <div className="rounded-lg gradient-secondary p-4 text-center">
          <Shield className="mx-auto h-8 w-8 mb-2 text-primary" />
          <h4 className="text-sm font-medium">Blockchain Secured</h4>
          <p className="text-xs text-muted-foreground mt-1">
            All certificates are verified on the blockchain
          </p>
        </div>
      </div>
    </div>
  );
}