-- 1. Create Profiles Table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'guru', 'staff')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create Students Table
CREATE TABLE students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nis TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  class TEXT NOT NULL,
  major TEXT NOT NULL CHECK (major IN ('TKJ', 'RPL', 'Multimedia')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Create Employee Attendance Table
CREATE TABLE employee_attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  check_in TIME,
  check_out TIME,
  status TEXT CHECK (status IN ('present', 'late', 'absent')),
  UNIQUE(user_id, date)
);

-- 4. Create Student Attendance Table
CREATE TABLE student_attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  status TEXT CHECK (status IN ('present', 'absent', 'sick', 'permission')),
  marked_by UUID REFERENCES profiles(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(student_id, date)
);

-- 5. Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_attendance ENABLE ROW LEVEL SECURITY;

-- Helper Functions to avoid recursion in RLS policies
CREATE OR REPLACE FUNCTION check_is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION check_is_guru_or_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'guru')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to delete user from auth.users (requires admin)
CREATE OR REPLACE FUNCTION delete_user_auth(target_user_id UUID)
RETURNS VOID AS $$
BEGIN
  IF check_is_admin() THEN
    DELETE FROM auth.users WHERE id = target_user_id;
  ELSE
    RAISE EXCEPTION 'Only admins can delete users from auth';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can insert profiles." ON profiles FOR INSERT WITH CHECK (check_is_admin());
CREATE POLICY "Admins can update profiles." ON profiles FOR UPDATE USING (check_is_admin());
CREATE POLICY "Admins can delete profiles." ON profiles FOR DELETE USING (check_is_admin());

-- Students Policies
CREATE POLICY "Students are viewable by authenticated users." ON students FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage students." ON students FOR INSERT, UPDATE, DELETE USING (check_is_admin());
CREATE POLICY "Admins can view students." ON students FOR SELECT USING (check_is_admin());

-- Employee Attendance Policies
CREATE POLICY "Employees can view own attendance." ON employee_attendance FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Employees can insert own check-in." ON employee_attendance FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Employees can update own check-out." ON employee_attendance FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all employee attendance." ON employee_attendance FOR SELECT USING (check_is_admin());

-- Student Attendance Policies
CREATE POLICY "Teachers and admins can view student attendance." ON student_attendance FOR SELECT USING (check_is_guru_or_admin());
CREATE POLICY "Teachers and admins can manage student attendance." ON student_attendance FOR INSERT, UPDATE, DELETE USING (check_is_guru_or_admin());

-- 6. Trigger for Profile Creation on Auth Sign Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_count INTEGER;
BEGIN
  -- Check if this is the first user to make them admin
  SELECT count(*) INTO user_count FROM public.profiles;
  
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    CASE 
      WHEN user_count = 0 THEN 'admin'
      ELSE COALESCE(NEW.raw_user_meta_data->>'role', 'staff')
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
