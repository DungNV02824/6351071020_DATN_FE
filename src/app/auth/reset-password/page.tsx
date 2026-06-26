'use client';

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
import { PasswordStrength } from '@/components/ui/password-strength';
import { logger } from '@/lib/logger';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, ArrowLeft, CheckCircle, Lock } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Image from 'next/image';
import * as z from 'zod';

const resetPasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(1, 'Mật khẩu là bắt buộc')
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
      .regex(/[a-z]/, 'Mật khẩu phải chứa chữ thường')
      .regex(/[A-Z]/, 'Mật khẩu phải chứa chữ hoa')
      .regex(/\d/, 'Mật khẩu phải chứa số'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      return;
    }
    setTokenValid(true);
  }, [token]);

  // HÀM XỬ LÝ GỌI API ĐẶT LẠI MẬT KHẨU TRỰC TIẾP
  async function onSubmit(data: ResetPasswordFormValues) {
    if (!token) {
      setError('Không tìm thấy mã xác thực (token).');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          new_password: data.password, // Tên trường khớp với ảnh Swagger
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'Đặt lại mật khẩu thất bại. Mã xác thực có thể đã hết hạn.');
      }

      // Thành công
      setIsSuccess(true);
      logger.authSuccess('Đặt lại mật khẩu thành công');

    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra, vui lòng thử lại.');
      logger.error('Reset password API error:', err);
    } finally {
      setIsLoading(false);
    }
  }

  // Xóa lỗi khi người dùng nhập lại
  const passwordValue = form.watch('password');
  if (error && passwordValue) {
    setError(null);
  }

  // Giao diện Đang kiểm tra token
  if (tokenValid === null) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-white'>
        <div className='text-center'>
          <div className='mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-[#00bba7]'></div>
          <p className='text-[#6a7282]'>Đang xác thực mã đặt lại...</p>
        </div>
      </div>
    );
  }

  // Giao diện Token không hợp lệ
  if (tokenValid === false) {
    return (
      <div className='flex min-h-screen bg-white'>
        <div className='flex w-full flex-col lg:w-[661px]'>
          <div className='flex items-start justify-between px-12 pt-12'>
            <Logo />
            <div className='flex items-center gap-3'>
              <span className='text-xs text-[#657282] italic'>Nhớ mật khẩu?</span>
              <Link href='/auth/login'>
                <Button variant='outline' size='default' className='h-9 rounded-full px-6'>
                  <span className='mt-[3px] text-xs font-medium text-gray-600 italic'>ĐĂNG NHẬP</span>
                </Button>
              </Link>
            </div>
          </div>
          <div className='flex flex-1 items-center justify-center px-12'>
            <div className='w-full max-w-[26rem] space-y-8'>
              <div className='text-center'>
                <AlertTriangle className='mx-auto mb-6 h-16 w-16 text-red-500' />
                <h1 className='mb-4 text-2xl leading-9 font-medium tracking-[0.07px] text-[#101828]'>
                  Liên kết đặt lại không hợp lệ
                </h1>
                <p className='text-base leading-6 font-normal tracking-tight text-[#6a7282]'>
                  Liên kết này không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu một liên kết mới.
                </p>
              </div>
              <div className='flex flex-col space-y-3'>
                <Link href='/auth/forgot-password'>
                  <Button variant='gradient' size='lg' className='w-full'>
                    <span className='font-semibold'>Yêu cầu liên kết mới</span>
                  </Button>
                </Link>
                <Link href='/auth/login'>
                  <Button variant='outline' size='lg' className='w-full'>
                    <ArrowLeft className='mr-2 h-4 w-4' />
                    <span className='font-medium'>Quay lại đăng nhập</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className='relative hidden flex-1 bg-gradient-to-br from-[#e6f9f0] to-[#d1f5e3] lg:block'>
          <div className='flex h-full items-center justify-center p-12'>
            <Image src='/images/medical-physician-doctor-man.png' alt='Medical Professional' fill className='object-cover' priority />
          </div>
        </div>
      </div>
    );
  }

  // Giao diện Thành công
  if (isSuccess) {
    return (
      <div className='flex min-h-screen bg-white'>
        <div className='flex w-full flex-col lg:w-[661px]'>
          <div className='flex items-start justify-between px-12 pt-12'>
            <Logo />
            <div className='flex items-center gap-3'>
              <span className='text-xs text-[#657282] italic'>Nhớ mật khẩu?</span>
              <Link href='/auth/login'>
                <Button variant='outline' size='default' className='h-9 rounded-full px-6'>
                  <span className='mt-[3px] text-xs font-medium text-gray-600 italic'>ĐĂNG NHẬP</span>
                </Button>
              </Link>
            </div>
          </div>
          <div className='flex flex-1 items-center justify-center px-12'>
            <div className='w-full max-w-[26rem] space-y-8'>
              <div className='text-center'>
                <CheckCircle className='mx-auto mb-6 h-16 w-16 text-green-500' />
                <h1 className='mb-4 text-2xl leading-9 font-medium tracking-[0.07px] text-[#101828]'>
                  Mật khẩu đã được cập nhật!
                </h1>
                <p className='text-base leading-6 font-normal tracking-tight text-[#6a7282]'>
                  Bây giờ bạn có thể đăng nhập bằng mật khẩu mới của mình.
                </p>
              </div>
              <Link href='/auth/login'>
                <Button variant='gradient' size='lg' className='w-full'>
                  <span className='font-semibold'>Tiếp tục đăng nhập</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <div className='relative hidden flex-1 bg-gradient-to-br from-[#e6f9f0] to-[#d1f5e3] lg:block'>
          <div className='flex h-full items-center justify-center p-12'>
            <Image src='/images/medical-physician-doctor-man.png' alt='Medical Professional' fill className='object-cover' priority />
          </div>
        </div>
      </div>
    );
  }

  // Giao diện Form Đặt mật khẩu mới
  return (
    <div className='flex min-h-screen bg-white'>
      <div className='flex w-full flex-col lg:w-[661px]'>
        <div className='flex items-start justify-between px-12 pt-12'>
          <Logo />
          <div className='flex items-center gap-3'>
            <span className='text-xs text-[#657282] italic'>Nhớ mật khẩu?</span>
            <Link href='/auth/login'>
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
                Đặt mật khẩu mới
              </h1>
              <p className='text-base leading-6 font-normal tracking-tight text-[#6a7282]'>
                Vui lòng nhập mật khẩu mới của bạn bên dưới.
              </p>
            </div>

            {error && (
              <div className='rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-500 italic'>
                {error}
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-1'>
                <FormField
                  control={form.control}
                  name='password'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu mới</FormLabel>
                      <FormControl>
                        <Input type='password' placeholder='Mật khẩu mới' disabled={isLoading} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch('password') && (
                  <div className='py-2'>
                    <PasswordStrength password={form.watch('password')} />
                  </div>
                )}

                <FormField
                  control={form.control}
                  name='confirmPassword'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Xác nhận mật khẩu mới</FormLabel>
                      <FormControl>
                        <Input type='password' placeholder='Xác nhận mật khẩu' disabled={isLoading} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className='pt-3'>
                  <Button type='submit' variant='gradient' size='lg' className='w-full' disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <div className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                        <span className='font-semibold'>Đang cập nhật...</span>
                      </>
                    ) : (
                      <>
                        <Lock className='mr-2 h-4 w-4' />
                        <span className='font-semibold'>Cập nhật mật khẩu</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>

      <div className='relative hidden flex-1 bg-gradient-to-br from-[#e6f9f0] to-[#d1f5e3] lg:block'>
        <div className='flex h-full items-center justify-center p-12'>
          <Image src='/images/medical-physician-doctor-man.png' alt='Medical Professional' fill className='object-cover' priority />
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className='flex min-h-screen items-center justify-center bg-white'>
        <div className='text-center'>
          <div className='mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-[#00bba7]'></div>
          <p className='text-[#6a7282]'>Đang tải...</p>
        </div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}