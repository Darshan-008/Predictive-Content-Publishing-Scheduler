import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import { User, Bell, Shield, Database, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import * as api from '@/integrations/mongodb/client';
import jsPDF from 'jspdf';

export default function SettingsPage() {
  const { user } = useAuth();
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  // Load notification preferences from localStorage
  const [emailNotifications, setEmailNotifications] = useState(() => {
    const saved = localStorage.getItem('emailNotifications');
    return saved === 'true';
  });
  const [postReminders, setPostReminders] = useState(() => {
    const saved = localStorage.getItem('postReminders');
    return saved !== 'false'; // Default to true
  });
  const [isLoading, setIsLoading] = useState(false);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        {/* Account Settings */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-primary" />
              <div>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>Manage your account information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-sm">{user?.email || 'Not available'}</p>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Name</label>
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-sm">{user?.name || 'Not set'}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setEmailDialogOpen(true)}>
                Change Email
              </Button>
              <Button variant="outline" onClick={() => setPasswordDialogOpen(true)}>
                Change Password
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-primary" />
              <div>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Manage your notification preferences</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Email Notifications</p>
                <p className="text-xs text-muted-foreground">Receive email updates about your posts</p>
              </div>
              <Switch
                checked={emailNotifications}
                onCheckedChange={(checked) => {
                  setEmailNotifications(checked);
                  localStorage.setItem('emailNotifications', String(checked));
                  toast.success(checked ? 'Email notifications enabled' : 'Email notifications disabled');
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Post Reminders</p>
                <p className="text-xs text-muted-foreground">Get reminded before scheduled posts</p>
              </div>
              <Switch
                checked={postReminders}
                onCheckedChange={(checked) => {
                  setPostReminders(checked);
                  localStorage.setItem('postReminders', String(checked));
                  toast.success(checked ? 'Post reminders enabled' : 'Post reminders disabled');
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-primary" />
              <div>
                <CardTitle>Security</CardTitle>
                <CardDescription>Manage your account security</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground">Add an extra layer of security</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.info('Two-factor authentication coming soon!')}
              >
                Set Up
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Active Sessions</p>
                <p className="text-xs text-muted-foreground">View and manage active sessions</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const sessions = localStorage.getItem('token') ? 1 : 0;
                  toast.info(`You have ${sessions} active session${sessions !== 1 ? 's' : ''}`);
                }}
              >
                View
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data & Storage */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Database className="w-5 h-5 text-primary" />
              <div>
                <CardTitle>Data & Storage</CardTitle>
                <CardDescription>Manage your data</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Export Data</p>
                <p className="text-xs text-muted-foreground">Download all your posts and data as PDF</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    setIsLoading(true);
                    const posts = await api.getPosts();
                    const scheduledPosts = await api.getScheduledPosts();
                    const analytics = await api.getAnalytics();
                    
                    // Create PDF
                    const doc = new jsPDF();
                    let yPos = 20;
                    const pageWidth = doc.internal.pageSize.getWidth();
                    const margin = 20;
                    const maxWidth = pageWidth - (margin * 2);
                    
                    // Helper function to add text with word wrap
                    const addText = (text: string, x: number, y: number, fontSize: number = 10, isBold: boolean = false) => {
                      doc.setFontSize(fontSize);
                      if (isBold) {
                        doc.setFont('helvetica', 'bold');
                      } else {
                        doc.setFont('helvetica', 'normal');
                      }
                      
                      const lines = doc.splitTextToSize(text, maxWidth);
                      doc.text(lines, x, y);
                      return y + (lines.length * fontSize * 0.4);
                    };
                    
                    // Helper to check if we need a new page
                    const checkNewPage = (requiredSpace: number) => {
                      if (yPos + requiredSpace > doc.internal.pageSize.getHeight() - 20) {
                        doc.addPage();
                        yPos = 20;
                      }
                    };
                    
                    // Header
                    yPos = addText('Content Spark - Data Export', margin, yPos, 20, true);
                    yPos += 5;
                    yPos = addText(`Exported on: ${new Date().toLocaleString()}`, margin, yPos, 10);
                    yPos += 10;
                    
                    // User Information
                    checkNewPage(30);
                    yPos = addText('Account Information', margin, yPos, 14, true);
                    yPos += 5;
                    yPos = addText(`Email: ${user?.email || 'N/A'}`, margin, yPos, 10);
                    yPos += 5;
                    yPos = addText(`Name: ${user?.name || 'Not set'}`, margin, yPos, 10);
                    yPos += 10;
                    
                    // Posts Section
                    checkNewPage(40);
                    yPos = addText(`Posts (${posts.length})`, margin, yPos, 14, true);
                    yPos += 5;
                    
                    if (posts.length === 0) {
                      yPos = addText('No posts yet.', margin, yPos, 10);
                      yPos += 5;
                    } else {
                      posts.forEach((post: any, index: number) => {
                        checkNewPage(40);
                        if (index > 0) yPos += 5;
                        yPos = addText(`${index + 1}. ${post.title || 'Untitled'}`, margin, yPos, 12, true);
                        yPos += 5;
                        yPos = addText(`Platform: ${post.platform} | Status: ${post.status}`, margin, yPos, 9);
                        if (post.published_at) {
                          yPos += 4;
                          yPos = addText(`Published: ${new Date(post.published_at).toLocaleDateString()}`, margin, yPos, 9);
                        }
                        if (post.content) {
                          yPos += 4;
                          const contentPreview = post.content.length > 200 
                            ? post.content.substring(0, 200) + '...' 
                            : post.content;
                          yPos = addText(`Content: ${contentPreview}`, margin, yPos, 9);
                        }
                        if (post.engagement) {
                          yPos += 4;
                          const engagement = post.engagement;
                          const total = engagement.likes + engagement.comments + engagement.shares + engagement.clicks;
                          yPos = addText(
                            `Engagement: ${engagement.likes} likes, ${engagement.comments} comments, ${engagement.shares} shares, ${engagement.clicks} clicks (Total: ${total})`,
                            margin,
                            yPos,
                            9
                          );
                        }
                      });
                    }
                    yPos += 10;
                    
                    // Scheduled Posts Section
                    checkNewPage(40);
                    yPos = addText(`Scheduled Posts (${scheduledPosts.length})`, margin, yPos, 14, true);
                    yPos += 5;
                    
                    if (scheduledPosts.length === 0) {
                      yPos = addText('No scheduled posts.', margin, yPos, 10);
                      yPos += 5;
                    } else {
                      scheduledPosts.forEach((post: any, index: number) => {
                        checkNewPage(40);
                        if (index > 0) yPos += 5;
                        yPos = addText(`${index + 1}. ${post.title || 'Untitled'}`, margin, yPos, 12, true);
                        yPos += 5;
                        yPos = addText(`Platform: ${post.platform} | Status: ${post.status}`, margin, yPos, 9);
                        yPos += 4;
                        yPos = addText(`Scheduled for: ${new Date(post.scheduled_for).toLocaleString()}`, margin, yPos, 9);
                        if (post.content) {
                          yPos += 4;
                          const contentPreview = post.content.length > 200 
                            ? post.content.substring(0, 200) + '...' 
                            : post.content;
                          yPos = addText(`Content: ${contentPreview}`, margin, yPos, 9);
                        }
                      });
                    }
                    yPos += 10;
                    
                    // Analytics Section
                    if (analytics) {
                      checkNewPage(60);
                      yPos = addText('Analytics Summary', margin, yPos, 14, true);
                      yPos += 5;
                      
                      if (analytics.bestDays && analytics.bestDays.length > 0) {
                        yPos = addText('Best Posting Days:', margin, yPos, 11, true);
                        yPos += 5;
                        analytics.bestDays.slice(0, 5).forEach((day: any, index: number) => {
                          checkNewPage(15);
                          yPos = addText(`${index + 1}. ${day.day}: ${day.avgEngagement} avg engagement`, margin + 5, yPos, 9);
                        });
                        yPos += 5;
                      }
                      
                      if (analytics.bestHours && analytics.bestHours.length > 0) {
                        checkNewPage(30);
                        yPos = addText('Best Posting Hours:', margin, yPos, 11, true);
                        yPos += 5;
                        analytics.bestHours.slice(0, 5).forEach((hour: any, index: number) => {
                          checkNewPage(15);
                          const hourStr = `${hour.hour}:00`;
                          yPos = addText(`${index + 1}. ${hourStr}: ${hour.avgEngagement} avg engagement`, margin + 5, yPos, 9);
                        });
                        yPos += 5;
                      }
                      
                      if (analytics.topPlatforms && analytics.topPlatforms.length > 0) {
                        checkNewPage(30);
                        yPos = addText('Platform Performance:', margin, yPos, 11, true);
                        yPos += 5;
                        analytics.topPlatforms.forEach((platform: any, index: number) => {
                          checkNewPage(15);
                          yPos = addText(`${platform.platform}: ${platform.totalEngagement.toLocaleString()} total engagement`, margin + 5, yPos, 9);
                        });
                      }
                    }
                    
                    // Footer
                    const totalPages = doc.getNumberOfPages();
                    for (let i = 1; i <= totalPages; i++) {
                      doc.setPage(i);
                      doc.setFontSize(8);
                      doc.text(
                        `Page ${i} of ${totalPages} - Content Spark`,
                        pageWidth / 2,
                        doc.internal.pageSize.getHeight() - 10,
                        { align: 'center' }
                      );
                    }
                    
                    // Save PDF
                    const fileName = `content-spark-export-${new Date().toISOString().split('T')[0]}.pdf`;
                    doc.save(fileName);
                    
                    toast.success('Data exported to PDF successfully!');
                  } catch (error: any) {
                    toast.error('Failed to export data: ' + (error.message || 'Unknown error'));
                  } finally {
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  'Export'
                )}
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-destructive">Delete Account</p>
                <p className="text-xs text-muted-foreground">Permanently delete your account and all data</p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteDialogOpen(true)}
              >
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Change Email Dialog */}
        <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Email</DialogTitle>
              <DialogDescription>
                Enter your new email address. You'll need to verify it.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="newEmail">New Email</Label>
                <Input
                  id="newEmail"
                  type="email"
                  placeholder="new@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setEmailDialogOpen(false); setNewEmail(''); }}>
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (!newEmail || !newEmail.includes('@')) {
                    toast.error('Please enter a valid email address');
                    return;
                  }
                  setIsLoading(true);
                  try {
                    await api.updateEmail(newEmail);
                    toast.success('Email updated successfully! Please verify your new email.');
                    setEmailDialogOpen(false);
                    setNewEmail('');
                    // Refresh page to show new email
                    window.location.reload();
                  } catch (error: any) {
                    toast.error('Failed to change email: ' + (error.message || 'Unknown error'));
                  } finally {
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading || !newEmail}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Email'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Change Password Dialog */}
        <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Password</DialogTitle>
              <DialogDescription>
                Enter your current password and choose a new one.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setPasswordDialogOpen(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (!currentPassword || !newPassword || !confirmPassword) {
                    toast.error('Please fill in all fields');
                    return;
                  }
                  if (newPassword.length < 6) {
                    toast.error('Password must be at least 6 characters');
                    return;
                  }
                  if (newPassword !== confirmPassword) {
                    toast.error('Passwords do not match');
                    return;
                  }
                  setIsLoading(true);
                  try {
                    await api.updatePassword(currentPassword, newPassword);
                    toast.success('Password updated successfully!');
                    setPasswordDialogOpen(false);
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  } catch (error: any) {
                    toast.error('Failed to change password: ' + (error.message || 'Unknown error'));
                  } finally {
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading || !currentPassword || !newPassword || !confirmPassword}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Password'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Account Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-destructive">Delete Account</DialogTitle>
              <DialogDescription>
                This action cannot be undone. This will permanently delete your account and all your data.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete your account? All your posts, scheduled content, and analytics will be permanently deleted.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  setIsLoading(true);
                  try {
                    await api.deleteAccount();
                    toast.success('Account deleted successfully');
                    // Clear local storage and redirect to login
                    localStorage.clear();
                    window.location.href = '/';
                  } catch (error: any) {
                    toast.error('Failed to delete account: ' + (error.message || 'Unknown error'));
                  } finally {
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete Account'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

