'use client';

import { Google } from '@/components/icons';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth';
import { logger } from '@/lib/logger';
import { ROUTES } from '@/lib/constants';
import { registerFormSchema, type RegisterFormValues } from '@/lib/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Image from 'next/image';

export default function RegisterPage() {
  const router = useRouter();
  
  // Local states để quản lý logic API trực tiếp
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const { loginWithGoogle, isAuthenticated } = useAuth();

  // Redirect nếu đã đăng nhập
  useEffect(() => {
    if (isAuthenticated) {
      router.push(ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, router]);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  // HÀM XỬ LÝ GỌI API ĐĂNG KÝ TRỰC TIẾP
  async function onSubmit(data: RegisterFormValues) {
    setLocalLoading(true);
    setLocalError(null);

    try {
      // Gộp firstName và lastName thành full_name theo yêu cầu API trong ảnh
      const fullName = `${data.lastName} ${data.firstName}`.trim();

      const response = await fetch('http://127.0.0.1:8000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          full_name: fullName,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        // Xử lý lỗi từ backend (ví dụ: email đã tồn tại)
        throw new Error(result.detail || 'Đăng ký thất bại. Vui lòng thử lại.');
      }

      // Đăng ký thành công
      setIsSuccess(true);
      
      // Đợi 2 giây để người dùng thấy thông báo thành công (giống code cũ của bạn)
      setTimeout(() => {
        router.push(ROUTES.AUTH.LOGIN);
      }, 2000);

    } catch (error: any) {
      setLocalError(error.message || 'Đã có lỗi xảy ra trong quá trình đăng ký');
      logger.error('Registration API error:', error);
    } finally {
      setLocalLoading(false);
    }
  }

  const isFormLoading = localLoading || form.formState.isSubmitting;

  return (
    <div className='flex min-h-screen bg-white'>
      {/* Left Side - Form */}
      <div className='flex w-full flex-col lg:w-[661px]'>
        <div className='flex items-start justify-between px-12 pt-12'>
          <Logo />
          <div className='flex items-center gap-3'>
            <span className='text-xs text-[#657282] italic'>Đã có tài khoản?</span>
            <Link href={ROUTES.AUTH.LOGIN}>
              <Button variant='outline' size='default' className='h-9 rounded-full px-6'>
                <span className='mt-[3px] text-xs font-medium text-gray-600 italic'>ĐĂNG NHẬP</span>
              </Button>
            </Link>
          </div>
        </div>

        <div className='flex flex-1 items-center justify-center px-12'>
          <div className='w-full max-w-[26rem] space-y-8'>
            <div className='space-y-2'>
              <h1 className='text-2xl leading-9 font-medium tracking-[0.07px] text-[#101828]'>
                Chào mừng đến VHealth!
              </h1>
              <p className='text-base leading-6 font-normal tracking-tight text-[#6a7282]'>
                Đăng ký tài khoản của bạn
              </p>
            </div>

            {/* Hiển thị lỗi từ API */}
            {localError && (
              <div className='rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-500 italic'>
                {localError}
              </div>
            )}

            {/* Hiển thị thông báo thành công */}
            {isSuccess && (
              <div className='rounded-md border border-green-200 bg-green-50 p-3 text-xs text-green-600 italic'>
                Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='firstName'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tên</FormLabel>
                        <FormControl>
                          <Input type='text' placeholder='Tên' disabled={isFormLoading} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='lastName'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Họ</FormLabel>
                        <FormControl>
                          <Input type='text' placeholder='Họ' disabled={isFormLoading} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name='email'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type='email' placeholder='Nhập email của bạn' disabled={isFormLoading} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='password'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu</FormLabel>
                      <FormControl>
                        <Input type='password' placeholder='Tạo mật khẩu mạnh' disabled={isFormLoading} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='confirmPassword'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Xác nhận mật khẩu</FormLabel>
                      <FormControl>
                        <Input type='password' placeholder='Xác nhận mật khẩu' disabled={isFormLoading} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type='submit' variant='gradient' size='lg' className='w-full' disabled={isFormLoading || isSuccess}>
                  {isFormLoading ? (
                    <>
                      <div className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent'></div>
                      <span className='font-semibold'>Đang tạo tài khoản...</span>
                    </>
                  ) : (
                    <span className='font-semibold'>Đăng ký</span>
                  )}
                </Button>
              </form>
            </Form>

            <div className='space-y-2'>
              <div className='text-center'>
                <span className='text-xs text-[#95a1af] italic'>Tạo tài khoản với</span>
              </div>
              <div className='flex items-center justify-center'>
                <Button
                  type='button'
                  variant='social'
                  size='icon-lg'
                  onClick={loginWithGoogle}
                  disabled={isFormLoading}
                  className='flex items-center justify-center'
                >
                  <Google className='h-5 w-5' />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className='relative hidden flex-1 bg-gradient-to-br from-[#e6f9f0] to-[#d1f5e3] lg:block'>
        <div className='flex h-full items-center justify-center p-12'>
          <Image src='/images/medical-physician-doctor-man.png' alt='Medical Professional' fill className='object-cover' priority />
        </div>
      </div>
    </div>
  );
}