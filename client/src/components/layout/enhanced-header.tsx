import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  BookOpen, 
  FileText, 
  Video, 
  Presentation,
  Menu,
  X,
  Home,
  Settings
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

export function EnhancedHeader() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    {
      label: "Home",
      href: "/",
      icon: Home,
      description: "Dashboard"
    },
    {
      label: "Watch Here",
      href: "/videos",
      icon: Video,
      description: "Video Lessons",
      highlight: true
    },
    {
      label: "Read Here", 
      href: "/documents/pdf",
      icon: BookOpen,
      description: "PDF Documents",
      highlight: true
    },
    {
      label: "Presentations",
      href: "/documents/ppt", 
      icon: Presentation,
      description: "PPT Slides",
      highlight: true
    }
  ];

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 lg:px-6">
        {/* Logo/Brand */}
        <div className="flex items-center space-x-2">
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                EduPortal
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const active = isActive(item.href);
            
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={active ? "default" : "ghost"}
                  size="sm"
                  className={`
                    relative h-10 px-3 lg:px-4 transition-all duration-200
                    ${item.highlight ? 'hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-950 dark:hover:to-purple-950' : ''}
                    ${active && item.highlight ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700' : ''}
                  `}
                >
                  <IconComponent className={`w-4 h-4 mr-2 ${item.highlight ? 'drop-shadow-sm' : ''}`} />
                  <span className="text-sm font-medium">{item.label}</span>
                  {item.highlight && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-gradient-to-r from-orange-400 to-red-500 rounded-full animate-pulse" />
                  )}
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* User Menu & Mobile Toggle */}
        <div className="flex items-center space-x-2">
          {/* User Info */}
          <div className="hidden sm:flex items-center space-x-3">
            {user && user.profileImageUrl && (
              <img 
                src={user.profileImageUrl} 
                alt="Profile"
                className="w-8 h-8 rounded-full border-2 border-gray-200 dark:border-gray-700"
              />
            )}
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.email}
              </p>
            </div>
          </div>

          {/* Admin Link */}
          <Link href="/admin">
            <Button variant="outline" size="sm" className="hidden sm:flex">
              <Settings className="w-4 h-4 mr-2" />
              Admin
            </Button>
          </Link>

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t bg-background/95 backdrop-blur">
          <div className="container py-4 px-4">
            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                const active = isActive(item.href);
                
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={active ? "default" : "ghost"}
                      size="sm"
                      className={`
                        w-full justify-start h-12 px-4 transition-all duration-200
                        ${item.highlight ? 'hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-950 dark:hover:to-purple-950' : ''}
                        ${active && item.highlight ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : ''}
                      `}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <IconComponent className="w-5 h-5 mr-3" />
                      <div className="text-left">
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className="text-xs opacity-70">{item.description}</div>
                      </div>
                      {item.highlight && (
                        <div className="ml-auto w-2 h-2 bg-gradient-to-r from-orange-400 to-red-500 rounded-full animate-pulse" />
                      )}
                    </Button>
                  </Link>
                );
              })}
              
              {/* Mobile Admin Link */}
              <Link href="/admin">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start h-12 px-4"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Settings className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Admin Panel</div>
                    <div className="text-xs opacity-70">Manage content</div>
                  </div>
                </Button>
              </Link>
            </nav>

            {/* Mobile User Info */}
            <div className="mt-4 pt-4 border-t flex items-center space-x-3">
              {user && user.profileImageUrl && (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile"
                  className="w-10 h-10 rounded-full border-2 border-gray-200 dark:border-gray-700"
                />
              )}
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}