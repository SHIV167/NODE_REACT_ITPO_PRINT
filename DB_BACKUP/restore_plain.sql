--
-- PostgreSQL database dump
--

\restrict Z2VEyxa86VSm9Cfv8Ozjza010AcmVUlIAGq5dwXlpmL6FmjYLvL64B1bWJ68ksR

-- Dumped from database version 17.12
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: employees; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employees (
    id integer NOT NULL,
    employee_code text NOT NULL,
    full_name text NOT NULL,
    mobile text NOT NULL,
    designation text NOT NULL,
    email text,
    company text,
    photo_path text,
    qr_token text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE ONLY public.employees ALTER COLUMN id SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN employee_code SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN full_name SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN mobile SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN designation SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN email SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN company SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN photo_path SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN qr_token SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN is_active SET (pg_attver=34473752);
ALTER TABLE ONLY public.employees ALTER COLUMN created_at SET (pg_attver=34473752);


ALTER TABLE public.employees OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employees_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employees_id_seq OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employees_id_seq OWNED BY public.employees.id;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sessions (
    token text NOT NULL,
    user_id integer NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE ONLY public.sessions ALTER COLUMN token SET (pg_attver=35082568);
ALTER TABLE ONLY public.sessions ALTER COLUMN user_id SET (pg_attver=35082568);
ALTER TABLE ONLY public.sessions ALTER COLUMN expires_at SET (pg_attver=35082568);
ALTER TABLE ONLY public.sessions ALTER COLUMN created_at SET (pg_attver=35082568);


ALTER TABLE public.sessions OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password_hash text NOT NULL,
    full_name text,
    role text DEFAULT 'admin'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE ONLY public.users ALTER COLUMN id SET (pg_attver=35016408);
ALTER TABLE ONLY public.users ALTER COLUMN username SET (pg_attver=35016408);
ALTER TABLE ONLY public.users ALTER COLUMN password_hash SET (pg_attver=35016408);
ALTER TABLE ONLY public.users ALTER COLUMN full_name SET (pg_attver=35016408);
ALTER TABLE ONLY public.users ALTER COLUMN role SET (pg_attver=35016408);
ALTER TABLE ONLY public.users ALTER COLUMN created_at SET (pg_attver=35016408);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: verification_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.verification_logs (
    id integer NOT NULL,
    employee_id integer,
    qr_token text NOT NULL,
    was_valid boolean NOT NULL,
    ip_address text,
    verified_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE ONLY public.verification_logs ALTER COLUMN id SET (pg_attver=34501832);
ALTER TABLE ONLY public.verification_logs ALTER COLUMN employee_id SET (pg_attver=34501832);
ALTER TABLE ONLY public.verification_logs ALTER COLUMN qr_token SET (pg_attver=34501832);
ALTER TABLE ONLY public.verification_logs ALTER COLUMN was_valid SET (pg_attver=34501832);
ALTER TABLE ONLY public.verification_logs ALTER COLUMN ip_address SET (pg_attver=34501832);
ALTER TABLE ONLY public.verification_logs ALTER COLUMN verified_at SET (pg_attver=34501832);


ALTER TABLE public.verification_logs OWNER TO postgres;

--
-- Name: verification_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.verification_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.verification_logs_id_seq OWNER TO postgres;

--
-- Name: verification_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.verification_logs_id_seq OWNED BY public.verification_logs.id;


--
-- Name: employees id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees ALTER COLUMN id SET DEFAULT nextval('public.employees_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: verification_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_logs ALTER COLUMN id SET DEFAULT nextval('public.verification_logs_id_seq'::regclass);


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employees (id, employee_code, full_name, mobile, designation, email, company, photo_path, qr_token, is_active, created_at) FROM stdin;
177	AJAY2111	AJAY	+916280761675	Housekeeping	ajay123@gmail.com	SONI MGT.	/uploads/photos/26d2afca-6f54-45ec-aa0f-a4489de52fc4.jpeg	PP-PLTUWP8Z	t	2026-11-27 10:26:48.227958+05:30
178	ZAFAR7483	Zafar	+918467096932	Housekeeping	jafar123@gmail.com	SONI MGT.	/uploads/photos/9ec6b6cf-29d6-40e6-8a98-c91101b8485c.jpeg	PP-H22PGSGT	t	2026-11-27 10:26:48.238329+05:30
179	SHISHU7938	SHISHUPAL	+919520185337	Housekeeping	shishupal123@gmail.com	SONI MGT.	/uploads/photos/c61b1219-87a7-494d-b0af-a8e169d3a7c1.jpeg	PP-TX7RU3P8	t	2026-11-27 10:26:48.242035+05:30
180	SANJEE2106	SANJEEV SINGH	+91	Housekeeping	sanjeevsingh123@gmail.com	SONI MGT.	/uploads/photos/e8ad7b40-05f0-478e-9b0b-ad01a35ea9dc.jpeg	PP-L3BV4R6Y	t	2026-11-27 10:26:48.244944+05:30
181	RIZWAN3931	RIZWAN	+919810587591	Housekeeping	rizwan123@gmail.com	SONI MGT.	/uploads/photos/cab156c3-816d-496b-ad05-cebf4beb33f8.jpeg	PP-HZ7HJBYH	t	2026-11-27 10:26:48.249146+05:30
182	SURESH6218	SURESH	+918477081357	Housekeeping	suresh123@gmail.com	SONI MGT.	/uploads/photos/ada775ae-9b19-4a94-a4e9-0ec8be359f6f.jpeg	PP-VRZYT5AT	t	2026-11-27 10:26:48.252708+05:30
183	AJITKU8620	AJIT KUMAR	+919773754637	Housekeeping	ajitkumar123@gmail.com	SONI MGT.	/uploads/photos/cd94b769-d6c5-4b94-b7be-41a89ec97079.jpeg	PP-7MDA5WFW	t	2026-11-27 10:26:48.256322+05:30
184	JANNAT5006	Jannat	+918851876482	Housekeeping	jannat123@gmail.com	SONI MGT.	/uploads/photos/a1e88a80-e6cc-41f0-87e6-6fedb176ada3.jpeg	PP-CFJMPUBF	t	2026-11-27 10:26:48.259885+05:30
185	KULDEE5567	KULDEEP KUMAR	+917992073206	Housekeeping	kuldeepkumar123@gmail.com	SONI MGT.	/uploads/photos/9ae0ea6a-858b-4ab2-8990-b5595ba8e3e5.jpeg	PP-ZGFHD2XY	t	2026-11-27 10:26:48.262746+05:30
186	SHAMSE4262	SHAMSER	+919315248173	Housekeeping	shamser123@gmail.com	SONI MGT.	/uploads/photos/2b489bcf-7bfc-46df-ab49-c2840fcff4e3.jpeg	PP-DLV9BGNY	t	2026-11-27 10:26:48.266841+05:30
187	ARPITS5118	ARPIT SUNA	+916372175149	Housekeeping	arpitsuna123@gmail.com	SONI MGT.	/uploads/photos/4b264746-4f83-4ff9-a4eb-b15e66ad049f.jpeg	PP-YWNC5QLN	t	2026-11-27 10:26:48.269997+05:30
188	POORAN6796	POORAN	+918881911073	Housekeeping	pooran123@gmail.com	SONI MGT.	/uploads/photos/116a43e0-f529-4c40-8ea6-7a5343774c29.jpeg	PP-5QU5JHJE	t	2026-11-27 10:26:48.273328+05:30
189	NEHA9735	Neha	+918368503296	Housekeeping	neha123@gmail.com	SONI MGT.	/uploads/photos/54295b86-8aaa-4e10-bf9a-216bd1f317c6.jpeg	PP-FRP2K9UZ	t	2026-11-27 10:26:48.276494+05:30
190	AMAN4218	AMAN	+917060120971	Housekeeping	amankumar123@gmail.com	SONI MGT.	/uploads/photos/cad8fdbc-1a39-4e62-8e53-ff150c429270.jpeg	PP-UQ4XJ9LH	t	2026-11-27 10:26:48.280024+05:30
191	REENU8081	REENU	+919873441325	Housekeeping	reenu123@gmail.com	SONI MGT.	/uploads/photos/c9935e4a-913f-437e-ad80-1c8dce67c7b1.jpeg	PP-FUZESD9F	t	2026-11-27 10:26:48.283013+05:30
192	URMILA8667	URMILA	+918860753090	Housekeeping	urmila123@gmail.com	SONI MGT.	/uploads/photos/7415d426-d790-44d4-a582-65743ffff2b7.jpeg	PP-7KYZJEUC	t	2026-11-27 10:26:48.286199+05:30
193	AKASH2159	AKASH	+917303250081	Housekeeping	akash123@gmail.com	SONI MGT.	/uploads/photos/955b6c58-9b8c-4fa0-b8ef-39b9617f465e.jpeg	PP-BDU2FD8K	t	2026-11-27 10:26:48.288952+05:30
194	MEENU9976	Meenu	+917303250081	Housekeeping	meenu123@gmail.com	SONI MGT.	/uploads/photos/6094eea4-0798-4fdf-b7cb-be462bf70413.jpeg	PP-YZCBGGJJ	t	2026-11-27 10:26:48.29208+05:30
195	PANKAJ3073	PankaJ	+919026823315	Housekeeping	pankaj123@gmail.com	SONI MGT.	/uploads/photos/2c8ddcbe-4640-49fa-9e88-5f098319f7fd.jpeg	PP-Q5CYA8FP	t	2026-11-27 10:26:48.295786+05:30
196	CHOTEL7312	Chotelal paswan	+917397136418	Housekeeping	chotelalpaswan123@gmail.com	SONI MGT.	/uploads/photos/0a1652c2-1514-4099-9005-d6154e413055.jpeg	PP-53JSGLQC	t	2026-11-27 10:26:48.299746+05:30
197	DHARME8541	Dharmendra Singh	+917830107550	Housekeeping	dharmrndrasingh123@gmail.com	SONI MGT.	/uploads/photos/98b2784b-7eae-4195-8763-5d6126b2959a.jpeg	PP-CRH4N4W3	t	2026-11-27 10:26:48.304582+05:30
198	MADANL7259	Madan Lal	+918477959875	Housekeeping	madanlal123@gmail.com	SONI MGT.	/uploads/photos/4f62c0d4-004a-44e4-bb4b-c9abf97b14af.jpeg	PP-SYMG8WPM	t	2026-11-27 10:26:48.308078+05:30
199	RAGHUV3470	Raghuvar dayal	+917818864541	Housekeeping	rahuvardayal123@gmail.com	SONI MGT.	/uploads/photos/653afc62-ac83-4a32-b873-b56517265f8c.jpeg	PP-5P4U3YND	t	2026-11-27 10:26:48.311788+05:30
200	JAGDIS6500	Jagdish	+918273136029	Housekeeping	dharmrndrasingh123@gmail.com	SONI MGT.	/uploads/photos/41a5206d-25bd-41f8-b37e-0aaf3e083284.jpeg	PP-SQWPMFSM	t	2026-11-27 10:26:48.315437+05:30
201	VIJAYP8122	Vijay pal	+919258451533	Housekeeping	vijaypal123@gmail.com	SONI MGT.	/uploads/photos/513f3c35-c860-42ea-b537-b356b7c84249.jpeg	PP-WKVJADU6	t	2026-11-27 10:26:48.318625+05:30
202	NARESH8041	Naresh kumar	+919762732802	Housekeeping	nareshkumar123@gmail.com	SONI MGT.	/uploads/photos/7c339895-9c18-42b8-818d-272fbf16a921.jpeg	PP-5HYM8FW7	t	2026-11-27 10:26:48.322129+05:30
203	KALYAN2474	Kalyan Singh	+919258451533	Housekeeping	kalyansingh123@gmail.com	SONI MGT.	/uploads/photos/da292193-54a9-4df1-8a2c-3078e07039c1.jpeg	PP-JL8LNUG2	t	2026-11-27 10:26:48.32533+05:30
204	BENIRA6185	Beni ram	+918535026917	Housekeeping	beniram123@gmail.com	SONI MGT.	/uploads/photos/1692cf82-9877-40ff-a3c4-1b7325da5c0e.jpeg	PP-PAZWX9QC	t	2026-11-27 10:26:48.328526+05:30
205	RAMNIW7222	Ram Niwas	+919068102582	Housekeeping	ramniwas123@gmail.com	SONI MGT.	/uploads/photos/15bdf700-926b-4d8a-bdbc-96cf78dd363c.jpeg	PP-G69VYGXW	t	2026-11-27 10:26:48.332091+05:30
206	MANOHA2612	Manohar lal	+919675061404	Housekeeping	manoharlal123@gmail.com	SONI MGT.	/uploads/photos/dc8ae9f0-693b-4940-b5bd-dc229a70ceda.jpeg	PP-HBP9VRWY	t	2026-11-27 10:26:48.335561+05:30
207	RAGHUV2299	Raghuveer	+919520185337	Housekeeping	raghuveer123@gmail.com	SONI MGT.	/uploads/photos/9ca55567-b5e6-45fc-8632-a0ebcdecc1a8.jpeg	PP-2Z6TJLZG	t	2026-11-27 10:26:48.341211+05:30
208	PRAVES9102	Pravesh Kumar	+919761866542	Housekeeping	praveshkumar123@gmail.com	SONI MGT.	/uploads/photos/f0fa0bd2-6e2a-48e9-8ca0-cff13599e3ed.jpeg	PP-8L4ZP7AC	t	2026-11-27 10:26:48.344896+05:30
209	PARASR7831	PARAS RAM	+917217010346	Housekeeping	parasram123@gmail.com	SONI MGT.	/uploads/photos/9b766d0e-bc35-4c57-aa94-fddfe24fa943.jpeg	PP-CP45Z6MH	t	2026-11-27 10:26:48.349008+05:30
210	PRAVEE6213	PRAVEEN	+918800479707	DRIVER	praveen123@gmail.com	SONI MGT.	/uploads/photos/df3794a3-7597-402d-a533-80b84ebe7d99.jpeg	PP-XEHSHT28	t	2026-11-27 10:26:48.352364+05:30
211	VIKASK5139	VIKAS KUMAR	+919871961762	Housekeeping	praveen123@gmail.com	SONI MGT.	/uploads/photos/e99faaf8-e9c6-4e42-ad62-0a3ed2899f59.jpeg	PP-WZWCYCSQ	t	2026-11-27 10:26:48.356268+05:30
212	DEEPUK1705	DEEPU KUMAR	+9198719 61762	Housekeeping	deepukumar123@gmail.com	SONI MGT.	/uploads/photos/1dde9f97-403e-4cb2-b495-fc61c8ea97bd.jpeg	PP-TM5HJ5HY	t	2026-11-27 10:26:48.359546+05:30
213	IBRAAN6082	IBRAAN	+9198718073960	Housekeeping	ibraan123@gmail.com	SONI MGT.	/uploads/photos/49c35d51-ca0e-4acf-9b4d-914c6be3b46e.png	PP-6HQ3NVTR	t	2026-11-27 10:26:48.362481+05:30
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessions (token, user_id, expires_at, created_at) FROM stdin;
2a45e00c025a8fec342bb6b3d516aedead82e442640df912f5ac62fb948e9568	1	2026-11-27 19:26:22.2+05:30	2026-11-27 11:26:22.202781+05:30
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password_hash, full_name, role, created_at) FROM stdin;
1	admin	41ab4fd6dfa445f6535b3f47f97aae8d:e3f76d20b9ac9ae032f2502b6ff5f8678ae295aad7e7a16f091116787c18218174e3c01f98e9a9b203c9bc9ecb5c295702b6cf7fe6359c7375be8871c954cff4	Administrator	admin	2026-11-27 11:26:13.542411+05:30
\.


--
-- Data for Name: verification_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.verification_logs (id, employee_id, qr_token, was_valid, ip_address, verified_at) FROM stdin;
1	\N	PP-QMW3AQKZ	t	::1	2026-11-27 08:56:55.708247+05:30
\.


--
-- Name: employees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employees_id_seq', 213, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 1, true);


--
-- Name: verification_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.verification_logs_id_seq', 1, true);


--
-- Name: employees employees_employee_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_employee_code_key UNIQUE (employee_code);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (id);


--
-- Name: employees employees_qr_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_qr_token_key UNIQUE (qr_token);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (token);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: verification_logs verification_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_logs
    ADD CONSTRAINT verification_logs_pkey PRIMARY KEY (id);


--
-- Name: idx_employees_employee_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employees_employee_code ON public.employees USING btree (employee_code);


--
-- Name: idx_employees_qr_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employees_qr_token ON public.employees USING btree (qr_token);


--
-- Name: idx_verification_logs_qr_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_verification_logs_qr_token ON public.verification_logs USING btree (qr_token);


--
-- Name: idx_verification_logs_verified_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_verification_logs_verified_at ON public.verification_logs USING btree (verified_at DESC);


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: verification_logs verification_logs_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_logs
    ADD CONSTRAINT verification_logs_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict Z2VEyxa86VSm9Cfv8Ozjza010AcmVUlIAGq5dwXlpmL6FmjYLvL64B1bWJ68ksR

