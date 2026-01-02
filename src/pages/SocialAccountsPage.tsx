import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '@/integrations/mongodb/client';
import { Linkedin, Twitter, Instagram, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountStatistics } from '@/components/social/AccountStatistics';
import { BestTimeToPost } from '@/components/social/BestTimeToPost';

interface SocialAccount {
  id: string;
  platform: 'linkedin' | 'twitter' | 'instagram';
  accountName?: string;
  accountUsername?: string;
  isActive: boolean;
}

export default function SocialAccountsPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<'linkedin' | 'twitter' | 'instagram' | null>(null);
  const [accessToken, setAccessToken] = useState('');
  const [accountId, setAccountId] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountUsername, setAccountUsername] = useState('');

  const { data: accounts = [], isLoading } = useQuery<SocialAccount[]>({
    queryKey: ['social-accounts'],
    queryFn: async () => {
      return await api.getSocialAccounts();
    },
  });

  const connectMutation = useMutation({
    mutationFn: async (data: {
      platform: string;
      accessToken: string;
      accountId: string;
      accountName?: string;
      accountUsername?: string;
    }) => {
      if (data.platform === 'linkedin') {
        return await api.connectLinkedIn(data);
      } else if (data.platform === 'twitter') {
        return await api.connectTwitter(data);
      } else if (data.platform === 'instagram') {
        return await api.connectInstagram(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-accounts'] });
      toast.success(`${selectedPlatform} account connected successfully!`);
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Failed to connect: ${error.message || 'Unknown error'}`);
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (accountId: string) => {
      return await api.disconnectSocialAccount(accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-accounts'] });
      toast.success('Account disconnected');
    },
    onError: (error: any) => {
      toast.error(`Failed to disconnect: ${error.message || 'Unknown error'}`);
    },
  });

  const resetForm = () => {
    setAccessToken('');
    setAccountId('');
    setAccountName('');
    setAccountUsername('');
    setSelectedPlatform(null);
  };

  const handleConnect = (platform: 'linkedin' | 'twitter' | 'instagram') => {
    setSelectedPlatform(platform);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!accessToken || !accountId || !selectedPlatform) {
      toast.error('Please fill in all required fields');
      return;
    }

    connectMutation.mutate({
      platform: selectedPlatform,
      accessToken,
      accountId,
      accountName: accountName || undefined,
      accountUsername: accountUsername || undefined,
    });
  };

  const getAccountForPlatform = (platform: string) => {
    return accounts.find((acc) => acc.platform === platform);
  };

  const platformInfo = {
    linkedin: {
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'bg-blue-600',
      description: 'Connect your LinkedIn account to publish professional content',
    },
    twitter: {
      name: 'Twitter',
      icon: Twitter,
      color: 'bg-sky-500',
      description: 'Connect your Twitter account to share tweets',
    },
    instagram: {
      name: 'Instagram',
      icon: Instagram,
      color: 'bg-gradient-to-r from-purple-500 to-pink-500',
      description: 'Connect your Instagram account to post content',
    },
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-lg" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Social Media Accounts</h1>
          <p className="text-muted-foreground">Connect your social media accounts to publish content directly</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(Object.keys(platformInfo) as Array<'linkedin' | 'twitter' | 'instagram'>).map((platform) => {
            const account = getAccountForPlatform(platform);
            const info = platformInfo[platform];
            const Icon = info.icon;

            return (
              <Card key={platform} className="glass-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${info.color} text-white`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{info.name}</CardTitle>
                        <CardDescription className="text-xs mt-1">{info.description}</CardDescription>
                      </div>
                    </div>
                    {account && account.isActive ? (
                      <Badge variant="default" className="bg-green-500">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Connected
                      </Badge>
                    ) : (
                      <Badge variant="outline">
                        <XCircle className="w-3 h-3 mr-1" />
                        Not Connected
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {account && account.isActive ? (
                    <div className="space-y-3">
                      {account.accountName && (
                        <div>
                          <p className="text-sm text-muted-foreground">Account</p>
                          <p className="font-medium">{account.accountName}</p>
                          {account.accountUsername && (
                            <p className="text-sm text-muted-foreground">@{account.accountUsername}</p>
                          )}
                        </div>
                      )}
                      <Button
                        variant="destructive"
                        size="sm"
                        className="w-full"
                        onClick={() => disconnectMutation.mutate(account.id)}
                        disabled={disconnectMutation.isPending}
                      >
                        {disconnectMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Disconnecting...
                          </>
                        ) : (
                          'Disconnect'
                        )}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      className={`w-full ${info.color} hover:opacity-90`}
                      onClick={() => handleConnect(platform)}
                    >
                      Connect {info.name}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Statistics and Best Times for Connected Accounts */}
        {accounts.filter(acc => acc.isActive).length > 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-foreground">Account Analytics</h2>
              <p className="text-muted-foreground">View statistics and best posting times for your connected accounts</p>
            </div>

            <Tabs 
              defaultValue={accounts.find(acc => acc.isActive)?.id || accounts.filter(acc => acc.isActive)[0]?.id || ''} 
              className="space-y-4"
            >
              <TabsList className={`grid w-full ${accounts.filter(acc => acc.isActive).length === 1 ? 'grid-cols-1' : accounts.filter(acc => acc.isActive).length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {accounts
                  .filter(acc => acc.isActive)
                  .map((account) => {
                    const info = platformInfo[account.platform];
                    const Icon = info.icon;
                    return (
                      <TabsTrigger key={account.id} value={account.id} className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        {info.name}
                      </TabsTrigger>
                    );
                  })}
              </TabsList>

              {accounts
                .filter(acc => acc.isActive)
                .map((account) => {
                  const info = platformInfo[account.platform];
                  return (
                    <TabsContent key={account.id} value={account.id} className="space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <AccountStatistics accountId={account.id} platform={account.platform} />
                        <BestTimeToPost accountId={account.id} platform={account.platform} />
                      </div>
                    </TabsContent>
                  );
                })}
            </Tabs>
          </div>
        )}

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>How to Connect Your Accounts</CardTitle>
            <CardDescription>Step-by-step guide to get your access tokens and account IDs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Instagram Instructions */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Instagram className="w-5 h-5 text-pink-500" />
                <h4 className="font-semibold">Instagram Connection</h4>
              </div>
              <div className="pl-7 space-y-2">
                <p className="text-sm font-medium text-foreground">Step 1: Get Access Token</p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-2">
                  <li>Go to <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Facebook Graph API Explorer</a></li>
                  <li>Select your Instagram app from the "Meta App" dropdown</li>
                  <li>Click "Generate Access Token"</li>
                  <li>Select these permissions:
                    <ul className="list-disc list-inside ml-4 mt-1">
                      <li><code className="text-xs bg-muted px-1 rounded">instagram_basic</code></li>
                      <li><code className="text-xs bg-muted px-1 rounded">instagram_content_publish</code></li>
                      <li><code className="text-xs bg-muted px-1 rounded">pages_read_engagement</code></li>
                    </ul>
                  </li>
                  <li>Click "Generate" and copy the token</li>
                </ol>
                
                <p className="text-sm font-medium text-foreground mt-4">Step 2: Get Instagram Business Account ID</p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-2">
                  <li>In Graph API Explorer, run: <code className="text-xs bg-muted px-1 rounded">GET /me/accounts</code></li>
                  <li>Find your Facebook Page connected to Instagram</li>
                  <li>Copy the Page ID (this is your Account ID)</li>
                </ol>
                
                <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <p className="text-xs text-yellow-700 dark:text-yellow-400">
                    <strong>⚠️ Requirements:</strong> You need an Instagram Business Account (not personal) connected to a Facebook Page.
                  </p>
                </div>
              </div>
            </div>

            {/* Twitter Instructions */}
            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center gap-2">
                <Twitter className="w-5 h-5 text-sky-500" />
                <h4 className="font-semibold">Twitter Connection</h4>
              </div>
              <div className="pl-7 space-y-2">
                <p className="text-sm font-medium text-foreground">Step 1: Get Bearer Token</p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-2">
                  <li>Go to <a href="https://developer.twitter.com/en/portal/dashboard" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Twitter Developer Portal</a></li>
                  <li>Create a new project and app (or use existing)</li>
                  <li>Go to "Keys and tokens" tab</li>
                  <li>Generate a "Bearer Token" (OAuth 2.0)</li>
                  <li>Copy the Bearer Token</li>
                </ol>
                
                <p className="text-sm font-medium text-foreground mt-4">Step 2: Get User ID</p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-2">
                  <li>Use the Bearer Token to call: <code className="text-xs bg-muted px-1 rounded">GET /2/users/me</code></li>
                  <li>The response will include your User ID</li>
                  <li>Alternatively, you can use your Twitter username</li>
                </ol>
              </div>
            </div>

            {/* LinkedIn Instructions */}
            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center gap-2">
                <Linkedin className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold">LinkedIn Connection</h4>
              </div>
              <div className="pl-7 space-y-2">
                <p className="text-sm font-medium text-foreground">Step 1: Get Access Token</p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-2">
                  <li>Go to <a href="https://www.linkedin.com/developers/apps" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">LinkedIn Developers</a></li>
                  <li>Create a new app or select existing app</li>
                  <li>Go to "Auth" tab and note your Client ID and Client Secret</li>
                  <li>Use OAuth 2.0 flow to get an access token with <code className="text-xs bg-muted px-1 rounded">w_member_social</code> permission</li>
                  <li>Copy the access token</li>
                </ol>
                
                <p className="text-sm font-medium text-foreground mt-4">Step 2: Get Person ID</p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-2">
                  <li>Call <code className="text-xs bg-muted px-1 rounded">GET /v2/me</code> with your access token</li>
                  <li>The response includes your Person ID</li>
                  <li>We'll automatically convert it to URN format if needed</li>
                </ol>
              </div>
            </div>

            {/* General Note */}
            <div className="border-t pt-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>💡 Quick Tip:</strong> After getting your credentials, click "Connect" on any platform card above, 
                  paste your Access Token and Account ID, then click "Connect" to link your account.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  <strong>Note:</strong> For production use, you'll need to implement full OAuth 2.0 flow. 
                  This manual method is for testing and development purposes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Connect {selectedPlatform && platformInfo[selectedPlatform].name}</DialogTitle>
              <DialogDescription>
                Enter your access token and account information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="accessToken">Access Token *</Label>
                <Input
                  id="accessToken"
                  type="password"
                  placeholder="Enter access token"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {selectedPlatform === 'instagram' && 'Get this from Facebook Graph API Explorer with instagram_basic and instagram_content_publish permissions'}
                  {selectedPlatform === 'linkedin' && 'Get this from LinkedIn Developer Portal with w_member_social permission'}
                  {selectedPlatform === 'twitter' && 'Get this from Twitter Developer Portal (Bearer Token)'}
                  {!selectedPlatform && 'Get this from the platform\'s developer portal'}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountId">Account ID *</Label>
                <Input
                  id="accountId"
                  placeholder={
                    selectedPlatform === 'instagram' ? 'Instagram Business Account ID' :
                    selectedPlatform === 'linkedin' ? 'LinkedIn Person ID or URN' :
                    selectedPlatform === 'twitter' ? 'Twitter User ID' :
                    'Enter account/user ID'
                  }
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {selectedPlatform === 'instagram' && 'Your Instagram Business Account ID (found in Facebook Page settings)'}
                  {selectedPlatform === 'linkedin' ? 'Your LinkedIn Person ID (we\'ll convert to URN format if needed)' : ''}
                  {selectedPlatform === 'twitter' && 'Your Twitter User ID (we\'ll fetch it automatically if token is valid)'}
                  {!selectedPlatform && 'Your account/user ID'}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountName">Account Name (Optional)</Label>
                <Input
                  id="accountName"
                  placeholder="Display name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountUsername">Username (Optional)</Label>
                <Input
                  id="accountUsername"
                  placeholder="@username"
                  value={accountUsername}
                  onChange={(e) => setAccountUsername(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={connectMutation.isPending || !accessToken || !accountId}
              >
                {connectMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  'Connect'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

