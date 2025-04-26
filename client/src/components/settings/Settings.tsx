import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { getOpenAIApiKey, saveOpenAIApiKey, clearOpenAIApiKey } from '@/lib/openai';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Form validation schema for OpenAI settings
const openAIFormSchema = z.object({
  apiKey: z.string().min(1, { message: "API key is required" }),
});

// Form validation schema for user settings (for future implementation)
const userSettingsSchema = z.object({
  username: z.string().min(3, { message: "Username must be at least 3 characters" }).optional(),
  email: z.string().email({ message: "Invalid email address" }).optional(),
});

type OpenAIFormValues = z.infer<typeof openAIFormSchema>;
type UserSettingsFormValues = z.infer<typeof userSettingsSchema>;

const Settings = () => {
  const { toast } = useToast();
  const [apiKeyExists, setApiKeyExists] = useState(false);

  // Check if API key exists on mount
  useEffect(() => {
    const key = getOpenAIApiKey();
    setApiKeyExists(!!key);
    if (key) {
      openAIForm.setValue('apiKey', key);
    }
  }, []);

  // OpenAI settings form
  const openAIForm = useForm<OpenAIFormValues>({
    resolver: zodResolver(openAIFormSchema),
    defaultValues: {
      apiKey: "",
    },
  });

  // User settings form (for future implementation)
  const userSettingsForm = useForm<UserSettingsFormValues>({
    resolver: zodResolver(userSettingsSchema),
    defaultValues: {
      username: "",
      email: "",
    },
  });

  // Handle OpenAI API key submission
  const handleOpenAISubmit = (data: OpenAIFormValues) => {
    saveOpenAIApiKey(data.apiKey);
    setApiKeyExists(true);
    toast({
      title: "API Key Saved",
      description: "Your OpenAI API key has been saved successfully.",
    });
  };

  // Handle removing the API key
  const handleRemoveAPIKey = () => {
    clearOpenAIApiKey();
    openAIForm.reset({ apiKey: "" });
    setApiKeyExists(false);
    toast({
      title: "API Key Removed",
      description: "Your OpenAI API key has been removed.",
    });
  };

  // Handle user settings submission (placeholder for future implementation)
  const handleUserSettingsSubmit = (data: UserSettingsFormValues) => {
    toast({
      title: "Settings Saved",
      description: "Your user settings have been updated.",
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Settings</h2>

      <Tabs defaultValue="openai" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="openai">OpenAI API</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>

        <TabsContent value="openai">
          <Card>
            <CardHeader>
              <CardTitle>OpenAI API Settings</CardTitle>
              <CardDescription>
                Configure your OpenAI API key to enable AI-powered features in the application.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Current Status</h3>
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-2 ${apiKeyExists ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span>{apiKeyExists ? 'API Key is set' : 'No API Key configured'}</span>
                </div>
                {apiKeyExists && (
                  <p className="text-sm text-gray-500">
                    Your API key is securely stored in your browser. It is not sent to our servers.
                  </p>
                )}
              </div>

              <Form {...openAIForm}>
                <form onSubmit={openAIForm.handleSubmit(handleOpenAISubmit)} className="space-y-4">
                  <FormField
                    control={openAIForm.control}
                    name="apiKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>OpenAI API Key</FormLabel>
                        <FormControl>
                          <Input 
                            type="password" 
                            placeholder="sk-..." 
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          Enter your OpenAI API key to use AI features. You can get one from the <a href="https://platform.openai.com/account/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary underline">OpenAI dashboard</a>.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2">
                    {apiKeyExists && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleRemoveAPIKey}
                      >
                        Remove API Key
                      </Button>
                    )}
                    <Button type="submit">
                      {apiKeyExists ? 'Update API Key' : 'Save API Key'}
                    </Button>
                  </div>
                </form>
              </Form>

              <div className="rounded-md bg-gray-50 p-4 text-sm text-gray-700">
                <p className="font-medium mb-1">Note:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Your API key is stored locally in your browser and is not sent to our servers.</li>
                  <li>You will be charged by OpenAI for usage according to their pricing.</li>
                  <li>The application uses GPT-4o for AI features.</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Manage your account preferences and personal information.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...userSettingsForm}>
                <form onSubmit={userSettingsForm.handleSubmit(handleUserSettingsSubmit)} className="space-y-4">
                  <FormField
                    control={userSettingsForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input placeholder="Your username" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={userSettingsForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="your.email@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="pt-4">
                    <Button type="submit">Save Changes</Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
