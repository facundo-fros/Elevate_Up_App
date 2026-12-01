'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/services/supabase/client'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { profileSchema, type ProfileFormValues } from '@/lib/validations/profile'
import { Loader2Icon, UserIcon, MailIcon } from 'lucide-react'
import { AvatarUpload } from '@/components/profile/AvatarUpload'
import { useToast } from '@/components/ui/use-toast'

interface Profile {
  id: string
  created_at: string
  updated_at: string
  email: string
  full_name: string | null
  avatar_url: string | null
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()
  const queryClient = useQueryClient()
  const [user, setUser] = useState<Profile | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    const getUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (authUser) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single()

        if (profile) {
          setUser(profile)
          setValue('fullName', profile.full_name || '')
        }
      }
    }
    getUser()
  }, [setValue])

  const onSubmit = async (data: ProfileFormValues) => {
    if (!user) return

    setLoading(true)
    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name: data.fullName,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (updateError) throw updateError

      await queryClient.invalidateQueries({ queryKey: ['user-profile'] })

      toast({
        title: 'Profile updated',
        description: 'Your demo profile has been updated locally.',
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container max-w-2xl py-8">
      <Card className="bg-[#14161F]/95 border border-white/10">
        <CardHeader>
          <h1 className="text-2xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground">
            Customize your interactive demo profile (no password required)
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <AvatarUpload />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Input
                  id="fullName"
                  placeholder="Full Name"
                  className="pl-8"
                  {...register('fullName')}
                />
                <UserIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
              {errors.fullName && (
                <p className="text-sm text-destructive">{errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Input
                  id="email"
                  value={user?.email || 'alex.rivera@elevateup.io'}
                  disabled
                  className="pl-8 opacity-70"
                />
                <MailIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">
                Demo workspace account — changes persist in your browser session.
              </p>
            </div>

            <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700" disabled={loading}>
              {loading ? (
                <>
                  <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Profile'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
