'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { AuditLogViewer } from '@/components/security/AuditLogViewer';
import { MockDataService } from '@/lib/mock-data';
import { toast } from 'sonner';
import { Palette, Users, Shield, Upload, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const [theme, setTheme] = useState({
    app_title: 'Divorce Log',
    accent_color: '#3b82f6',
    header_image_path: '',
    app_icon_path: '',
    font_heading: 'Inter',
    font_body: 'Inter',
  });

  const [users, setUsers] = useState([
    { id: '1', email: 'admin@example.com', role: 'admin', active: true },
    { id: '2', email: 'viewer@example.com', role: 'viewer_legal', active: true },
  ]);

  const [newUser, setNewUser] = useState({ email: '', role: 'viewer_legal' });

  const handleThemeUpdate = async () => {
    // In a real app, this would update the theme in Supabase
    toast.success('Theme updated successfully');
  };

  const handleAddUser = async () => {
    if (!newUser.email) {
      toast.error('Please enter an email address');
      return;
    }

    const user = {
      id: Date.now().toString(),
      email: newUser.email,
      role: newUser.role,
      active: true,
    };

    setUsers([...users, user]);
    setNewUser({ email: '', role: 'viewer_legal' });
    toast.success('User added successfully');
  };

  const handleToggleUser = (userId: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, active: !user.active } : user
    ));
    toast.success('User status updated');
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter(user => user.id !== userId));
    toast.success('User deleted');
  };

  const handleImageUpload = (type: 'header' | 'icon') => {
    // In a real app, this would handle file upload to Supabase Storage
    toast.success(`${type} image uploaded successfully`);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your application settings and users</p>
        </div>

        <Tabs defaultValue="theme" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="theme">
              <Palette className="mr-2 h-4 w-4" />
              Theme
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="mr-2 h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="mr-2 h-4 w-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="audit">
              <Shield className="mr-2 h-4 w-4" />
              Audit Logs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="theme" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Application Branding</CardTitle>
                <CardDescription>Customize the appearance of your application</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="app_title">Application Title</Label>
                    <Input
                      id="app_title"
                      value={theme.app_title}
                      onChange={(e) => setTheme({ ...theme, app_title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accent_color">Accent Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="accent_color"
                        type="color"
                        value={theme.accent_color}
                        onChange={(e) => setTheme({ ...theme, accent_color: e.target.value })}
                        className="w-20"
                      />
                      <Input
                        value={theme.accent_color}
                        onChange={(e) => setTheme({ ...theme, accent_color: e.target.value })}
                        placeholder="#3b82f6"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="font_heading">Heading Font</Label>
                    <Select
                      value={theme.font_heading}
                      onValueChange={(value) => setTheme({ ...theme, font_heading: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Roboto">Roboto</SelectItem>
                        <SelectItem value="Open Sans">Open Sans</SelectItem>
                        <SelectItem value="Lato">Lato</SelectItem>
                        <SelectItem value="Montserrat">Montserrat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="font_body">Body Font</Label>
                    <Select
                      value={theme.font_body}
                      onValueChange={(value) => setTheme({ ...theme, font_body: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Roboto">Roboto</SelectItem>
                        <SelectItem value="Open Sans">Open Sans</SelectItem>
                        <SelectItem value="Lato">Lato</SelectItem>
                        <SelectItem value="Source Sans Pro">Source Sans Pro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Header Image</Label>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => handleImageUpload('header')}
                        className="flex-1"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Header Image
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Recommended: 1200x300px, PNG or JPG
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>App Icon</Label>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => handleImageUpload('icon')}
                        className="flex-1"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Upload App Icon
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Recommended: 512x512px, PNG
                    </p>
                  </div>
                </div>

                <Button onClick={handleThemeUpdate} className="w-full">
                  Save Theme Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage user access and roles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="new_user_email">Email Address</Label>
                    <Input
                      id="new_user_email"
                      type="email"
                      placeholder="user@example.com"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="new_user_role">Role</Label>
                    <Select
                      value={newUser.role}
                      onValueChange={(value) => setNewUser({ ...newUser, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="viewer_legal">Legal Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleAddUser} className="w-full">
                  Add User
                </Button>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Current Users</h3>
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="font-medium">{user.email}</p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {user.role.replace('_', ' ')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={user.active}
                          onCheckedChange={() => handleToggleUser(user.id)}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                          disabled={user.role === 'admin'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Configure security and audit settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enable Audit Logging</Label>
                      <p className="text-sm text-muted-foreground">
                        Track all user actions for security and compliance
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Require Strong Passwords</Label>
                      <p className="text-sm text-muted-foreground">
                        Enforce minimum password requirements
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Session Timeout</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically log out inactive users after 24 hours
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>File Encryption</Label>
                      <p className="text-sm text-muted-foreground">
                        Encrypt all uploaded files at rest
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>

                <Button className="w-full">
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit" className="space-y-6">
            <AuditLogViewer />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

