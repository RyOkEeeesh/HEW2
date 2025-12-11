--
-- PostgreSQL database cluster dump
--

\restrict cDbJMnhKk99QlWATfvHZh7T1uHYfg0f0FmuP0NNE9b8FZ3oLRMhR1J1gFoLKlbQ

SET default_transaction_read_only = off;

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

--
-- Roles
--

CREATE ROLE postgres;
ALTER ROLE postgres WITH SUPERUSER INHERIT CREATEROLE CREATEDB LOGIN REPLICATION BYPASSRLS PASSWORD 'SCRAM-SHA-256$4096:nOwYhv+rViySRtSJTxPsdg==$NVLNI0+IdZcjPIUMjKR1nTIL4/kAuZSdXn0kUtBTMOA=:y0wmXJu5ipky5QU1Y9k07DeljHMUvkqhuceEsvTK3YM=';

--
-- User Configurations
--








\unrestrict cDbJMnhKk99QlWATfvHZh7T1uHYfg0f0FmuP0NNE9b8FZ3oLRMhR1J1gFoLKlbQ

--
-- Databases
--

--
-- Database "template1" dump
--

\connect template1

--
-- PostgreSQL database dump
--

\restrict zitoTryoEvPBLBjS5ROaCsdQJNk4NAelrHf4RWjDcBzcDnbWLTMcJSriusQLI5v

-- Dumped from database version 18.1 (Debian 18.1-1.pgdg13+2)
-- Dumped by pg_dump version 18.1 (Debian 18.1-1.pgdg13+2)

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

--
-- PostgreSQL database dump complete
--

\unrestrict zitoTryoEvPBLBjS5ROaCsdQJNk4NAelrHf4RWjDcBzcDnbWLTMcJSriusQLI5v

--
-- Database "hew2_db" dump
--

--
-- PostgreSQL database dump
--

\restrict iBO97VgZZ3vrjWrvRidNXBR2iXY2n7koasV9x8HFXX8DT7ndM0hffhodAfok6Sn

-- Dumped from database version 18.1 (Debian 18.1-1.pgdg13+2)
-- Dumped by pg_dump version 18.1 (Debian 18.1-1.pgdg13+2)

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

--
-- Name: hew2_db; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE hew2_db WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE_PROVIDER = libc LOCALE = 'en_US.utf8';


ALTER DATABASE hew2_db OWNER TO postgres;

\unrestrict iBO97VgZZ3vrjWrvRidNXBR2iXY2n7koasV9x8HFXX8DT7ndM0hffhodAfok6Sn
\connect hew2_db
\restrict iBO97VgZZ3vrjWrvRidNXBR2iXY2n7koasV9x8HFXX8DT7ndM0hffhodAfok6Sn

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

--
-- Name: drizzle; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA drizzle;


ALTER SCHEMA drizzle OWNER TO postgres;

--
-- Name: uuid_generate_v7(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.uuid_generate_v7() RETURNS uuid
    LANGUAGE plpgsql
    AS $$
begin
  return encode(
    set_bit(
      set_bit(
        overlay(
          uuid_send(gen_random_uuid())
          placing substring(int8send(floor(extract(epoch from clock_timestamp()) * 1000)::bigint) from 3)
          from 1 for 6
        ),
        52, 1
      ),
      53, 1
    ),
    'hex')::uuid;
end
$$;


ALTER FUNCTION public.uuid_generate_v7() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: __drizzle_migrations; Type: TABLE; Schema: drizzle; Owner: postgres
--

CREATE TABLE drizzle.__drizzle_migrations (
    id integer NOT NULL,
    hash text NOT NULL,
    created_at bigint
);


ALTER TABLE drizzle.__drizzle_migrations OWNER TO postgres;

--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE; Schema: drizzle; Owner: postgres
--

CREATE SEQUENCE drizzle.__drizzle_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNER TO postgres;

--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: drizzle; Owner: postgres
--

ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNED BY drizzle.__drizzle_migrations.id;


--
-- Name: T_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_categories" (
    "C_categories_id" integer NOT NULL,
    "C_categories_name" character varying(255) NOT NULL
);


ALTER TABLE public."T_categories" OWNER TO postgres;

--
-- Name: T_categories_C_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_categories" ALTER COLUMN "C_categories_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_categories_C_categories_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_delivery; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_delivery" (
    "C_delivery_id" uuid DEFAULT public.uuid_generate_v7() NOT NULL,
    "C_sales_id" integer NOT NULL,
    "C_delivery_company_id" integer NOT NULL,
    "C_delivery_status_id" integer NOT NULL,
    "C_destination_address" character varying(255) NOT NULL,
    "C_tracking_number" character varying(255),
    "C_delivery_date" date
);


ALTER TABLE public."T_delivery" OWNER TO postgres;

--
-- Name: T_delivery_company; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_delivery_company" (
    "C_company_id" integer NOT NULL,
    "C_company_name" character varying(255),
    "C_value" integer
);


ALTER TABLE public."T_delivery_company" OWNER TO postgres;

--
-- Name: T_delivery_company_C_company_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_delivery_company" ALTER COLUMN "C_company_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_delivery_company_C_company_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_delivery_status; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_delivery_status" (
    "C_status_id" integer NOT NULL,
    "C_status" character varying(255) NOT NULL
);


ALTER TABLE public."T_delivery_status" OWNER TO postgres;

--
-- Name: T_delivery_status_C_status_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_delivery_status" ALTER COLUMN "C_status_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_delivery_status_C_status_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_favorites; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_favorites" (
    "C_favorite_id" integer NOT NULL,
    "C_product_detail_id" integer NOT NULL,
    "C_user_id" integer NOT NULL
);


ALTER TABLE public."T_favorites" OWNER TO postgres;

--
-- Name: T_favorites_C_favorite_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_favorites" ALTER COLUMN "C_favorite_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_favorites_C_favorite_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_follows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_follows" (
    "C_follow_id" integer NOT NULL,
    "C_user_id" integer NOT NULL,
    "C_following_id" integer NOT NULL
);


ALTER TABLE public."T_follows" OWNER TO postgres;

--
-- Name: T_follows_C_follow_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_follows" ALTER COLUMN "C_follow_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_follows_C_follow_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_items" (
    "C_item_id" integer NOT NULL,
    "C_item_amount" integer NOT NULL,
    "C_size_id" integer NOT NULL,
    "C_material_id" integer NOT NULL,
    "C_stock" integer NOT NULL
);


ALTER TABLE public."T_items" OWNER TO postgres;

--
-- Name: T_items_C_item_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_items" ALTER COLUMN "C_item_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_items_C_item_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_material; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_material" (
    "C_material_id" integer NOT NULL,
    "C_name" character varying(255) NOT NULL
);


ALTER TABLE public."T_material" OWNER TO postgres;

--
-- Name: T_material_C_material_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_material" ALTER COLUMN "C_material_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_material_C_material_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_payment_methods; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_payment_methods" (
    "C_payment_method_id" integer NOT NULL,
    "C_method_name" character varying(255) NOT NULL
);


ALTER TABLE public."T_payment_methods" OWNER TO postgres;

--
-- Name: T_payment_methods_C_payment_method_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_payment_methods" ALTER COLUMN "C_payment_method_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_payment_methods_C_payment_method_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_payments" (
    "C_payment_id" integer NOT NULL,
    "C_user_id" integer,
    "C_payment_method_id" integer
);


ALTER TABLE public."T_payments" OWNER TO postgres;

--
-- Name: T_payments_C_payment_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_payments" ALTER COLUMN "C_payment_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_payments_C_payment_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_prefectures; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_prefectures" (
    "C_prefecture_id" integer NOT NULL,
    "C_prefecture_name" character varying(255) NOT NULL
);


ALTER TABLE public."T_prefectures" OWNER TO postgres;

--
-- Name: T_prefectures_C_prefecture_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_prefectures" ALTER COLUMN "C_prefecture_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_prefectures_C_prefecture_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_product_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_product_details" (
    "C_product_detail_id" integer NOT NULL,
    "C_product_id" integer NOT NULL,
    "C_object_id" integer NOT NULL
);


ALTER TABLE public."T_product_details" OWNER TO postgres;

--
-- Name: T_product_details_C_product_detail_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_product_details" ALTER COLUMN "C_product_detail_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_product_details_C_product_detail_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_products" (
    "C_product_id" integer NOT NULL,
    "C_product_name" character varying(255) NOT NULL,
    "C_product_description" character varying(255) NOT NULL,
    "C_creator_id" integer,
    "C_listing_date" date NOT NULL,
    "C_amount" integer
);


ALTER TABLE public."T_products" OWNER TO postgres;

--
-- Name: T_products_C_product_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_products" ALTER COLUMN "C_product_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_products_C_product_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_sales; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_sales" (
    "C_sales_id" integer NOT NULL,
    "C_user_id" integer NOT NULL,
    "C_sales_date" date,
    "C_cart" boolean
);


ALTER TABLE public."T_sales" OWNER TO postgres;

--
-- Name: T_sales_C_sales_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_sales" ALTER COLUMN "C_sales_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_sales_C_sales_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_sales_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_sales_details" (
    "C_detail_id" integer NOT NULL,
    "C_sales_id" integer NOT NULL,
    "C_quantity" integer NOT NULL,
    "C_price" integer NOT NULL,
    "C_product_detail_id" integer NOT NULL
);


ALTER TABLE public."T_sales_details" OWNER TO postgres;

--
-- Name: T_sales_details_C_detail_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_sales_details" ALTER COLUMN "C_detail_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_sales_details_C_detail_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_size; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_size" (
    "C_size_id" integer NOT NULL,
    "C_width" numeric(5,2) NOT NULL,
    "C_height" numeric(5,2) NOT NULL,
    "C_depth" numeric(5,2) NOT NULL
);


ALTER TABLE public."T_size" OWNER TO postgres;

--
-- Name: T_size_C_size_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_size" ALTER COLUMN "C_size_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_size_C_size_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_tags; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_tags" (
    "C_tag_id" integer NOT NULL,
    "C_categorie_id" integer NOT NULL,
    "C_product_id" integer NOT NULL
);


ALTER TABLE public."T_tags" OWNER TO postgres;

--
-- Name: T_tags_C_tag_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_tags" ALTER COLUMN "C_tag_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_tags_C_tag_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: T_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."T_users" (
    "C_user_id" integer NOT NULL,
    "C_full_name" character varying(255),
    "C_nickname" character varying(255) NOT NULL,
    "C_email" character varying(255) NOT NULL,
    "C_password" character varying(255) NOT NULL,
    "C_birth_date" date,
    "C_phone_number" character varying(20),
    "C_introduction" character varying(255),
    "C_prefecture_id" integer,
    "C_like_delivery_company" integer
);


ALTER TABLE public."T_users" OWNER TO postgres;

--
-- Name: T_users_C_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."T_users" ALTER COLUMN "C_user_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."T_users_C_user_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: __drizzle_migrations id; Type: DEFAULT; Schema: drizzle; Owner: postgres
--

ALTER TABLE ONLY drizzle.__drizzle_migrations ALTER COLUMN id SET DEFAULT nextval('drizzle.__drizzle_migrations_id_seq'::regclass);


--
-- Data for Name: __drizzle_migrations; Type: TABLE DATA; Schema: drizzle; Owner: postgres
--

COPY drizzle.__drizzle_migrations (id, hash, created_at) FROM stdin;
\.


--
-- Data for Name: T_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_categories" ("C_categories_id", "C_categories_name") FROM stdin;
1	2025年
2	御当地
3	万博
4	大阪
5	てすと
6	あああ
7	TEST
8	レトロ
9	test
\.


--
-- Data for Name: T_delivery; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_delivery" ("C_delivery_id", "C_sales_id", "C_delivery_company_id", "C_delivery_status_id", "C_destination_address", "C_tracking_number", "C_delivery_date") FROM stdin;
019af120-ed94-754e-b2b5-44508e7e8b86	4	1	1		\N	\N
019af121-7705-7188-86fa-8bd5dbf75128	5	1	1		\N	\N
019af17c-0c71-7ab8-8450-38d866523c79	6	3	1		\N	\N
019af4d8-2c22-72ff-adbb-2a55cf68f8ea	8	3	1		\N	\N
019af4d8-8805-7837-9a09-6039336bfc1a	9	3	1		\N	\N
019af92a-92d1-7090-ae36-42b49d99e0f1	10	1	1		\N	\N
019afbfc-2ec4-7a2b-b0dd-1ef5b405c207	11	1	1		\N	\N
019afc56-4356-70f9-9bca-b6ec59579fb5	12	1	1		\N	\N
019afcee-6e68-7533-bc77-6053538a6aab	13	3	1		\N	\N
019afcf5-4a18-7c6a-8eb2-ba6d637960a7	14	2	1		\N	\N
019afd22-c1f0-7b18-aa43-4d2cd13ba800	15	3	1		\N	\N
\.


--
-- Data for Name: T_delivery_company; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_delivery_company" ("C_company_id", "C_company_name", "C_value") FROM stdin;
1	ヤマト運輸	500
2	佐川急便	1000
3	日本郵便	2000
\.


--
-- Data for Name: T_delivery_status; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_delivery_status" ("C_status_id", "C_status") FROM stdin;
1	切削中
2	商品準備中
3	発送待ち
4	輸送中
5	配達中
6	配達完了
\.


--
-- Data for Name: T_favorites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_favorites" ("C_favorite_id", "C_product_detail_id", "C_user_id") FROM stdin;
\.


--
-- Data for Name: T_follows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_follows" ("C_follow_id", "C_user_id", "C_following_id") FROM stdin;
\.


--
-- Data for Name: T_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_items" ("C_item_id", "C_item_amount", "C_size_id", "C_material_id", "C_stock") FROM stdin;
1	20000	1	1	500
2	50000	2	1	20
3	1000	3	5	2
\.


--
-- Data for Name: T_material; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_material" ("C_material_id", "C_name") FROM stdin;
1	鉄
2	アルミニウム
3	銅
4	ABS
5	TPU
\.


--
-- Data for Name: T_payment_methods; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_payment_methods" ("C_payment_method_id", "C_method_name") FROM stdin;
\.


--
-- Data for Name: T_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_payments" ("C_payment_id", "C_user_id", "C_payment_method_id") FROM stdin;
\.


--
-- Data for Name: T_prefectures; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_prefectures" ("C_prefecture_id", "C_prefecture_name") FROM stdin;
\.


--
-- Data for Name: T_product_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_product_details" ("C_product_detail_id", "C_product_id", "C_object_id") FROM stdin;
15	1	3
16	1	2
17	1	1
18	2	3
19	2	2
20	3	2
21	4	2
22	5	2
23	6	2
\.


--
-- Data for Name: T_products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_products" ("C_product_id", "C_product_name", "C_product_description", "C_creator_id", "C_listing_date", "C_amount") FROM stdin;
1	大阪万博マンホール	2025年度大阪万博のマンホールです	1	2025-11-08	500
2	Test Product	Test Description	3	2025-12-06	1000
3	Julius Wittingaa	てすと	1	2025-12-06	0
4	test	test	1	2025-12-06	2
5	あああああ	あああ\r\n	3	2025-12-08	0
6	aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa	aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa	3	2025-12-08	9999999
\.


--
-- Data for Name: T_sales; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_sales" ("C_sales_id", "C_user_id", "C_sales_date", "C_cart") FROM stdin;
4	1	2025-12-06	f
5	1	2025-12-06	f
6	1	2025-12-06	f
7	1	\N	t
8	3	2025-12-06	f
9	3	2025-12-06	f
10	3	2025-12-07	f
11	3	2025-12-08	f
12	3	2025-12-08	f
13	3	2025-12-08	f
14	3	2025-12-08	f
15	3	2025-12-08	f
\.


--
-- Data for Name: T_sales_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_sales_details" ("C_detail_id", "C_sales_id", "C_quantity", "C_price", "C_product_detail_id") FROM stdin;
10	4	1	1500	15
11	5	1	20500	17
12	5	1	50500	16
13	6	4	50500	16
14	6	1	20500	17
16	8	1	1500	15
20	10	1	1000	19
22	11	8	1000	19
21	11	10	0	20
23	11	3	500	16
24	12	1	0	20
25	12	1	2	21
26	12	1	500	16
27	13	3	2	21
28	13	1	0	20
29	14	1	0	22
30	15	1	0	20
31	15	1	0	22
32	15	1	500	16
33	15	1	9999999	23
\.


--
-- Data for Name: T_size; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_size" ("C_size_id", "C_width", "C_height", "C_depth") FROM stdin;
1	50.00	20.00	1.00
2	20.00	10.00	1.00
3	30.00	30.00	2.00
4	500.00	500.00	20.00
\.


--
-- Data for Name: T_tags; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_tags" ("C_tag_id", "C_categorie_id", "C_product_id") FROM stdin;
1	1	1
2	2	1
3	3	1
4	4	1
5	5	2
6	5	3
7	6	3
8	7	3
9	2	4
10	8	4
11	9	6
\.


--
-- Data for Name: T_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_users" ("C_user_id", "C_full_name", "C_nickname", "C_email", "C_password", "C_birth_date", "C_phone_number", "C_introduction", "C_prefecture_id", "C_like_delivery_company") FROM stdin;
2	\N	2n4e1x6n5228mipnhxwa	kaji@kaji.jp	$2b$10$llgbyke4UB/4c4RoJWk9FO9wPGri4NPkmWBLOE/UQJf1IBDD80KdC	\N	\N	\N	\N	\N
1	\N	offical	test1@test.jp	$2b$10$J1At0I4/UG0sZ33/Ovfouui6Cg1kP3gYWw3SrLU.0r8QhfSYtV2dK	\N	\N	ああああああああああああああああああああああああ	\N	3
3	\N	test	test@test.jp	$2b$10$J1At0I4/UG0sZ33/Ovfouui6Cg1kP3gYWw3SrLU.0r8QhfSYtV2dK	\N	\N	\N	\N	3
\.


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE SET; Schema: drizzle; Owner: postgres
--

SELECT pg_catalog.setval('drizzle.__drizzle_migrations_id_seq', 1, false);


--
-- Name: T_categories_C_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_categories_C_categories_id_seq"', 9, true);


--
-- Name: T_delivery_company_C_company_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_delivery_company_C_company_id_seq"', 3, true);


--
-- Name: T_delivery_status_C_status_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_delivery_status_C_status_id_seq"', 6, true);


--
-- Name: T_favorites_C_favorite_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_favorites_C_favorite_id_seq"', 1, false);


--
-- Name: T_follows_C_follow_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_follows_C_follow_id_seq"', 1, false);


--
-- Name: T_items_C_item_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_items_C_item_id_seq"', 3, true);


--
-- Name: T_material_C_material_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_material_C_material_id_seq"', 5, true);


--
-- Name: T_payment_methods_C_payment_method_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_payment_methods_C_payment_method_id_seq"', 1, false);


--
-- Name: T_payments_C_payment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_payments_C_payment_id_seq"', 1, false);


--
-- Name: T_prefectures_C_prefecture_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_prefectures_C_prefecture_id_seq"', 1, false);


--
-- Name: T_product_details_C_product_detail_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_product_details_C_product_detail_id_seq"', 23, true);


--
-- Name: T_products_C_product_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_products_C_product_id_seq"', 6, true);


--
-- Name: T_sales_C_sales_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_sales_C_sales_id_seq"', 15, true);


--
-- Name: T_sales_details_C_detail_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_sales_details_C_detail_id_seq"', 33, true);


--
-- Name: T_size_C_size_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_size_C_size_id_seq"', 4, true);


--
-- Name: T_tags_C_tag_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_tags_C_tag_id_seq"', 11, true);


--
-- Name: T_users_C_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_users_C_user_id_seq"', 4, true);


--
-- Name: __drizzle_migrations __drizzle_migrations_pkey; Type: CONSTRAINT; Schema: drizzle; Owner: postgres
--

ALTER TABLE ONLY drizzle.__drizzle_migrations
    ADD CONSTRAINT __drizzle_migrations_pkey PRIMARY KEY (id);


--
-- Name: T_categories T_categories_C_categories_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_categories"
    ADD CONSTRAINT "T_categories_C_categories_name_unique" UNIQUE ("C_categories_name");


--
-- Name: T_categories T_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_categories"
    ADD CONSTRAINT "T_categories_pkey" PRIMARY KEY ("C_categories_id");


--
-- Name: T_delivery_company T_delivery_company_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery_company"
    ADD CONSTRAINT "T_delivery_company_pkey" PRIMARY KEY ("C_company_id");


--
-- Name: T_delivery T_delivery_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery"
    ADD CONSTRAINT "T_delivery_pkey" PRIMARY KEY ("C_delivery_id");


--
-- Name: T_delivery_status T_delivery_status_C_status_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery_status"
    ADD CONSTRAINT "T_delivery_status_C_status_unique" UNIQUE ("C_status");


--
-- Name: T_delivery_status T_delivery_status_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery_status"
    ADD CONSTRAINT "T_delivery_status_pkey" PRIMARY KEY ("C_status_id");


--
-- Name: T_favorites T_favorites_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_favorites"
    ADD CONSTRAINT "T_favorites_pkey" PRIMARY KEY ("C_favorite_id");


--
-- Name: T_follows T_follows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_follows"
    ADD CONSTRAINT "T_follows_pkey" PRIMARY KEY ("C_follow_id");


--
-- Name: T_items T_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_items"
    ADD CONSTRAINT "T_items_pkey" PRIMARY KEY ("C_item_id");


--
-- Name: T_material T_material_C_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_material"
    ADD CONSTRAINT "T_material_C_name_unique" UNIQUE ("C_name");


--
-- Name: T_material T_material_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_material"
    ADD CONSTRAINT "T_material_pkey" PRIMARY KEY ("C_material_id");


--
-- Name: T_payment_methods T_payment_methods_C_method_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_payment_methods"
    ADD CONSTRAINT "T_payment_methods_C_method_name_unique" UNIQUE ("C_method_name");


--
-- Name: T_payment_methods T_payment_methods_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_payment_methods"
    ADD CONSTRAINT "T_payment_methods_pkey" PRIMARY KEY ("C_payment_method_id");


--
-- Name: T_payments T_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_payments"
    ADD CONSTRAINT "T_payments_pkey" PRIMARY KEY ("C_payment_id");


--
-- Name: T_prefectures T_prefectures_C_prefecture_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_prefectures"
    ADD CONSTRAINT "T_prefectures_C_prefecture_name_unique" UNIQUE ("C_prefecture_name");


--
-- Name: T_prefectures T_prefectures_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_prefectures"
    ADD CONSTRAINT "T_prefectures_pkey" PRIMARY KEY ("C_prefecture_id");


--
-- Name: T_product_details T_product_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_product_details"
    ADD CONSTRAINT "T_product_details_pkey" PRIMARY KEY ("C_product_detail_id");


--
-- Name: T_products T_products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_products"
    ADD CONSTRAINT "T_products_pkey" PRIMARY KEY ("C_product_id");


--
-- Name: T_sales_details T_sales_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_sales_details"
    ADD CONSTRAINT "T_sales_details_pkey" PRIMARY KEY ("C_detail_id");


--
-- Name: T_sales T_sales_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_sales"
    ADD CONSTRAINT "T_sales_pkey" PRIMARY KEY ("C_sales_id");


--
-- Name: T_size T_size_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_size"
    ADD CONSTRAINT "T_size_pkey" PRIMARY KEY ("C_size_id");


--
-- Name: T_tags T_tags_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_tags"
    ADD CONSTRAINT "T_tags_pkey" PRIMARY KEY ("C_tag_id");


--
-- Name: T_users T_users_C_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_users"
    ADD CONSTRAINT "T_users_C_email_unique" UNIQUE ("C_email");


--
-- Name: T_users T_users_C_nickname_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_users"
    ADD CONSTRAINT "T_users_C_nickname_unique" UNIQUE ("C_nickname");


--
-- Name: T_users T_users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_users"
    ADD CONSTRAINT "T_users_pkey" PRIMARY KEY ("C_user_id");


--
-- Name: T_delivery t_delivery_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery"
    ADD CONSTRAINT t_delivery_unique UNIQUE ("C_sales_id");


--
-- Name: T_delivery T_delivery_C_delivery_company_id_T_delivery_company_C_company_i; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery"
    ADD CONSTRAINT "T_delivery_C_delivery_company_id_T_delivery_company_C_company_i" FOREIGN KEY ("C_delivery_company_id") REFERENCES public."T_delivery_company"("C_company_id");


--
-- Name: T_delivery T_delivery_C_delivery_status_id_T_delivery_status_C_status_id_f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery"
    ADD CONSTRAINT "T_delivery_C_delivery_status_id_T_delivery_status_C_status_id_f" FOREIGN KEY ("C_delivery_status_id") REFERENCES public."T_delivery_status"("C_status_id");


--
-- Name: T_delivery T_delivery_C_sales_id_T_sales_C_sales_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery"
    ADD CONSTRAINT "T_delivery_C_sales_id_T_sales_C_sales_id_fk" FOREIGN KEY ("C_sales_id") REFERENCES public."T_sales"("C_sales_id");


--
-- Name: T_favorites T_favorites_C_product_detail_id_T_product_details_C_product_det; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_favorites"
    ADD CONSTRAINT "T_favorites_C_product_detail_id_T_product_details_C_product_det" FOREIGN KEY ("C_product_detail_id") REFERENCES public."T_product_details"("C_product_detail_id");


--
-- Name: T_favorites T_favorites_C_user_id_T_users_C_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_favorites"
    ADD CONSTRAINT "T_favorites_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES public."T_users"("C_user_id");


--
-- Name: T_follows T_follows_C_following_id_T_users_C_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_follows"
    ADD CONSTRAINT "T_follows_C_following_id_T_users_C_user_id_fk" FOREIGN KEY ("C_following_id") REFERENCES public."T_users"("C_user_id");


--
-- Name: T_follows T_follows_C_user_id_T_users_C_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_follows"
    ADD CONSTRAINT "T_follows_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES public."T_users"("C_user_id");


--
-- Name: T_items T_items_C_material_id_T_material_C_material_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_items"
    ADD CONSTRAINT "T_items_C_material_id_T_material_C_material_id_fk" FOREIGN KEY ("C_material_id") REFERENCES public."T_material"("C_material_id");


--
-- Name: T_items T_items_C_size_id_T_size_C_size_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_items"
    ADD CONSTRAINT "T_items_C_size_id_T_size_C_size_id_fk" FOREIGN KEY ("C_size_id") REFERENCES public."T_size"("C_size_id");


--
-- Name: T_payments T_payments_C_payment_method_id_T_payment_methods_C_payment_meth; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_payments"
    ADD CONSTRAINT "T_payments_C_payment_method_id_T_payment_methods_C_payment_meth" FOREIGN KEY ("C_payment_method_id") REFERENCES public."T_payment_methods"("C_payment_method_id");


--
-- Name: T_payments T_payments_C_user_id_T_users_C_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_payments"
    ADD CONSTRAINT "T_payments_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES public."T_users"("C_user_id");


--
-- Name: T_product_details T_product_details_C_object_id_T_items_C_item_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_product_details"
    ADD CONSTRAINT "T_product_details_C_object_id_T_items_C_item_id_fk" FOREIGN KEY ("C_object_id") REFERENCES public."T_items"("C_item_id");


--
-- Name: T_product_details T_product_details_C_product_id_T_products_C_product_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_product_details"
    ADD CONSTRAINT "T_product_details_C_product_id_T_products_C_product_id_fk" FOREIGN KEY ("C_product_id") REFERENCES public."T_products"("C_product_id");


--
-- Name: T_products T_products_C_creator_id_T_users_C_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_products"
    ADD CONSTRAINT "T_products_C_creator_id_T_users_C_user_id_fk" FOREIGN KEY ("C_creator_id") REFERENCES public."T_users"("C_user_id");


--
-- Name: T_sales T_sales_C_user_id_T_users_C_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_sales"
    ADD CONSTRAINT "T_sales_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES public."T_users"("C_user_id");


--
-- Name: T_sales_details T_sales_details_C_product_detail_id_T_product_details_C_product; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_sales_details"
    ADD CONSTRAINT "T_sales_details_C_product_detail_id_T_product_details_C_product" FOREIGN KEY ("C_product_detail_id") REFERENCES public."T_product_details"("C_product_detail_id");


--
-- Name: T_sales_details T_sales_details_C_sales_id_T_sales_C_sales_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_sales_details"
    ADD CONSTRAINT "T_sales_details_C_sales_id_T_sales_C_sales_id_fk" FOREIGN KEY ("C_sales_id") REFERENCES public."T_sales"("C_sales_id");


--
-- Name: T_tags T_tags_C_categorie_id_T_categories_C_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_tags"
    ADD CONSTRAINT "T_tags_C_categorie_id_T_categories_C_categories_id_fk" FOREIGN KEY ("C_categorie_id") REFERENCES public."T_categories"("C_categories_id");


--
-- Name: T_tags T_tags_C_product_id_T_products_C_product_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_tags"
    ADD CONSTRAINT "T_tags_C_product_id_T_products_C_product_id_fk" FOREIGN KEY ("C_product_id") REFERENCES public."T_products"("C_product_id");


--
-- Name: T_users T_users_C_prefecture_id_T_prefectures_C_prefecture_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_users"
    ADD CONSTRAINT "T_users_C_prefecture_id_T_prefectures_C_prefecture_id_fk" FOREIGN KEY ("C_prefecture_id") REFERENCES public."T_prefectures"("C_prefecture_id");


--
-- PostgreSQL database dump complete
--

\unrestrict iBO97VgZZ3vrjWrvRidNXBR2iXY2n7koasV9x8HFXX8DT7ndM0hffhodAfok6Sn

--
-- Database "postgres" dump
--

\connect postgres

--
-- PostgreSQL database dump
--

\restrict wBDXLuJALveyUG07pBEoHcw6IsnEvrBqOaudhqiFASTdEYx4ZUsh5GjlZmeelT9

-- Dumped from database version 18.1 (Debian 18.1-1.pgdg13+2)
-- Dumped by pg_dump version 18.1 (Debian 18.1-1.pgdg13+2)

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

--
-- PostgreSQL database dump complete
--

\unrestrict wBDXLuJALveyUG07pBEoHcw6IsnEvrBqOaudhqiFASTdEYx4ZUsh5GjlZmeelT9

--
-- PostgreSQL database cluster dump complete
--

