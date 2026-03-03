-- Create custom types
CREATE TYPE letter_status AS ENUM ('waiting', 'revealed', 'resolved');

-- Create Tables
CREATE TABLE public.letters (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    sender_id UUID REFERENCES auth.users(id) NOT NULL,
    receiver_id UUID REFERENCES auth.users(id) NOT NULL,
    title TEXT NOT NULL,
    status letter_status DEFAULT 'waiting' NOT NULL,
    reveal_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.letter_sections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    letter_id UUID REFERENCES public.letters(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL, -- e.g., 'text', 'image'
    content TEXT,
    image_url TEXT,
    order_index INTEGER NOT NULL
);

CREATE TABLE public.resolutions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    letter_id UUID REFERENCES public.letters(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    resolved_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.memories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    image_url TEXT NOT NULL,
    caption TEXT,
    date_taken DATE
);

-- Row Level Security (RLS)
ALTER TABLE public.letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.letter_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;


CREATE POLICY "Users can view all letters"
    ON public.letters FOR SELECT
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can insert letters"
    ON public.letters FOR INSERT
    WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update their letters"
    ON public.letters FOR UPDATE
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can view sections of their letters"
    ON public.letter_sections FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.letters l 
        WHERE l.id = letter_sections.letter_id 
        AND (l.sender_id = auth.uid() OR l.receiver_id = auth.uid())
    ));

CREATE POLICY "Users can insert sections for their letters"
    ON public.letter_sections FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.letters l 
        WHERE l.id = letter_sections.letter_id 
        AND l.sender_id = auth.uid()
    ));

CREATE POLICY "Users can view resolutions for their letters"
    ON public.resolutions FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.letters l 
        WHERE l.id = resolutions.letter_id 
        AND (l.sender_id = auth.uid() OR l.receiver_id = auth.uid())
    ));

CREATE POLICY "Users can insert resolutions"
    ON public.resolutions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view all memories"
    ON public.memories FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert memories"
    ON public.memories FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can map updates"
    ON public.memories FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete memories"
    ON public.memories FOR DELETE
    USING (auth.uid() = user_id);
-- Create Users Table (Public) to allow finding by email
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL
);

-- Trigger to insert into public.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Enable RLS on users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view users" ON public.users FOR SELECT USING (true);


-- Create Storage Bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('letters', 'letters', true) ON CONFLICT DO NOTHING;

-- Storage Policies
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT USING (bucket_id = 'letters');

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'letters' AND auth.role() = 'authenticated');
