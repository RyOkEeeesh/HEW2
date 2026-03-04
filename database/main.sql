--
-- PostgreSQL database cluster dump
--

\restrict Fmnc23DpBmi348nEKahf6gEJAYnctjoYukNJK2D2VvNgccKmvhAm4oB4Ry5HcRL

SET default_transaction_read_only = off;

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

--
-- Roles
--

CREATE ROLE postgres;
ALTER ROLE postgres WITH SUPERUSER INHERIT CREATEROLE CREATEDB LOGIN REPLICATION BYPASSRLS PASSWORD 'SCRAM-SHA-256$4096:qBTiCWX/fqu7asHxCq1oZw==$A9owXPPZvqkUQOJxYbVQ4w7+dqbqrApHJvN33DoP2Rg=:kmPktCz7fVL8oTIgL7r/OcLDJCDbr0R324XkjPGzMGc=';

--
-- User Configurations
--








\unrestrict Fmnc23DpBmi348nEKahf6gEJAYnctjoYukNJK2D2VvNgccKmvhAm4oB4Ry5HcRL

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

\restrict ET34qRSDuAAzjiS1xrPpjY44C6C0shaaSDEoULmnqxzPN6l5j57k90FCySa5bJg

-- Dumped from database version 18.3 (Debian 18.3-1.pgdg13+1)
-- Dumped by pg_dump version 18.3 (Debian 18.3-1.pgdg13+1)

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

\unrestrict ET34qRSDuAAzjiS1xrPpjY44C6C0shaaSDEoULmnqxzPN6l5j57k90FCySa5bJg

--
-- Database "hew2db" dump
--

--
-- PostgreSQL database dump
--

\restrict kWpuxP55QODq0sS2iNsBfRsdHiHC3MbfY1BD34yle98SnjuyzINeGZU0yluBdfP

-- Dumped from database version 18.3 (Debian 18.3-1.pgdg13+1)
-- Dumped by pg_dump version 18.3 (Debian 18.3-1.pgdg13+1)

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
-- Name: hew2db; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE hew2db WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE_PROVIDER = libc LOCALE = 'en_US.utf8';


ALTER DATABASE hew2db OWNER TO postgres;

\unrestrict kWpuxP55QODq0sS2iNsBfRsdHiHC3MbfY1BD34yle98SnjuyzINeGZU0yluBdfP
\connect hew2db
\restrict kWpuxP55QODq0sS2iNsBfRsdHiHC3MbfY1BD34yle98SnjuyzINeGZU0yluBdfP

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
    "C_delivery_id" uuid DEFAULT gen_random_uuid() NOT NULL,
    "C_sales_id" integer NOT NULL,
    "C_delivery_company_id" integer NOT NULL,
    "C_delivery_status_id" integer NOT NULL,
    "C_destination_address" character varying(255) NOT NULL,
    "C_delivery_name" character varying(255) NOT NULL,
    "C_delivery_post_number" character varying(8) NOT NULL,
    "C_delivary_phone_number" character varying(15) NOT NULL,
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
    "C_product_id" integer NOT NULL,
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
    "C_creator_id" integer NOT NULL,
    "C_listing_date" date NOT NULL,
    "C_amount" integer,
    "C_is_share" boolean NOT NULL,
    "C_image_count" integer,
    "C_public_id" uuid DEFAULT gen_random_uuid() NOT NULL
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
    "C_sales_date" date NOT NULL,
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
    "C_like_delivery_company" integer,
    "C_prefecture_id" integer,
    "C_avator" character varying(255) DEFAULT 'default/userIcon1.png'::character varying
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
-- Data for Name: T_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_categories" ("C_categories_id", "C_categories_name") FROM stdin;
3	qqqq
774	第17弾
775	全国
776	第18弾
777	第27弾
778	特別版
779	新宿区
780	台東区
781	墨田区
782	品川区
783	大田区
784	杉並区
785	練馬区
786	タグ1
787	タグ2
788	千代田区
789	世田谷区
790	渋谷区
791	豊島区
792	北区
793	足立区
794	小平市
795	東大和市
796	東久留米市
797	稲城市
798	第1弾
799	札幌市
800	第3弾
801	函館市
802	第4弾
803	旭川市
804	苫小牧市
805	稚内市
806	第5弾
807	小樽市
808	第７弾
809	釧路市
810	室蘭市
811	第11弾
812	帯広市
813	福島市
814	東松山市
815	白河市
816	青森市
817	いわき市
818	秋田市
819	鶴岡市
820	第2弾
821	郡山市
822	第6弾
823	山形市
824	第9弾
825	弘前市
826	第10弾
827	十和田市
828	七ヶ浜町
829	岩手県
830	釜石市
831	宮城県
832	須賀川市
833	能代市
834	新庄市
835	喜多方市
836	第12弾
837	盛岡市
838	第15弾
839	宮古市
840	第20弾
841	南部町
842	第25弾
843	第26弾
844	滝沢市
845	水戸市
846	さいたま市
847	所沢市
848	東京23区
849	八王子市
850	横須賀市
851	つくば市
852	足利市
853	船橋市
854	鎌ケ谷市
855	横浜市
856	宇都宮市
857	前橋市
858	富岡市
859	熊谷市
860	習志野市
861	厚木市
862	埼玉県
863	小金井市
864	川越市
865	大泉市
866	越谷市
867	戸田市
868	市川市
869	群馬県流域
870	上尾市
871	川崎市
872	川口市
873	羽生市
874	ふじみ野市
875	千葉市
876	袖ケ浦市
877	国分寺市
878	多摩市
879	土浦市
880	第7弾
881	藤岡市
882	昭島市
883	小田原市
884	第8弾
885	日光市
886	草津町
887	草加市
888	立川市
889	栃木市
890	佐野市
891	みどり市
892	相模原市
893	渋川市
894	木更津市
895	松戸市
896	日野市
897	藤沢市
898	大和市
899	座間市
900	調布市
901	町田市
902	桜川市
903	那須塩原市
904	川島町
905	館山市
906	市原市
907	国立市
908	伊勢原市
909	東京都
910	第16弾
911	桐生市
912	逗子市
913	入間市
914	第19弾
915	深谷市
916	第21弾
917	千葉県
918	青梅市
919	第22弾
920	山北町
921	第23弾
922	武蔵野市
923	綾瀬市
\.


--
-- Data for Name: T_delivery; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_delivery" ("C_delivery_id", "C_sales_id", "C_delivery_company_id", "C_delivery_status_id", "C_destination_address", "C_delivery_name", "C_delivery_post_number", "C_delivary_phone_number", "C_tracking_number", "C_delivery_date") FROM stdin;
72e71836-720e-4ddf-b37f-114d7658c03f	1	3	1	aa	aaa	1111111	0000000	\N	\N
5f25da4d-83ed-4148-995d-0323cbe2559b	2	3	1	aaa	test	1111111	0000000000	\N	\N
\.


--
-- Data for Name: T_delivery_company; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_delivery_company" ("C_company_id", "C_company_name", "C_value") FROM stdin;
1	ヤマト運輸	500
2	佐川急便	500
3	日本郵便	400
\.


--
-- Data for Name: T_delivery_status; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_delivery_status" ("C_status_id", "C_status") FROM stdin;
1	注文受付
2	発送準備中
3	発送済み
\.


--
-- Data for Name: T_favorites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_favorites" ("C_favorite_id", "C_product_id", "C_user_id") FROM stdin;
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
1	60000	2	1	100
2	50000	3	2	100
3	100000	4	3	100
4	500000	5	4	100
5	200000	1	5	100
6	10000	3	5	100
\.


--
-- Data for Name: T_material; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_material" ("C_material_id", "C_name") FROM stdin;
1	鉄
2	アルミ
3	銅
4	TPU
5	PET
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
1	1	2
2	2	1
\.


--
-- Data for Name: T_products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_products" ("C_product_id", "C_product_name", "C_product_description", "C_creator_id", "C_listing_date", "C_amount", "C_is_share", "C_image_count", "C_public_id") FROM stdin;
1	aaa	tea	1	2026-02-02	100	t	\N	087909c1-5e19-4794-bafa-2ffd08b34523
2	qqqq	qqqqq	1	2026-03-02	100	t	\N	acf1df55-a65e-4561-82a3-cc8d233d875b
395	日本下水道事業団	日本下水道事業団	1	2026-03-05	0	t	1	a3860b12-2594-4272-97e7-52fdf677ac86
396	UR都市機構	UR都市機構	1	2026-03-05	0	t	1	ab32add8-8654-4a31-95e0-1048e7fc3848
397	東京都都市作り公社	東京都都市作り公社	1	2026-03-05	0	t	1	90a3d343-cfcf-4cea-b77e-2561e9df6087
398	新宿区	新宿区	1	2026-03-05	0	t	1	94e6e3f3-9105-4354-9ff2-213e17838c11
399	台東区	台東区	1	2026-03-05	0	t	1	0f26bf7d-63c9-40e4-93bf-ef9a0ee981cb
400	墨田区	墨田区	1	2026-03-05	0	t	1	2a641c21-7c3d-41dc-a7c8-9c02cce46027
401	品川区	品川区	1	2026-03-05	0	t	1	b693b617-fa2b-4fbf-a361-34807fae25c9
402	大田区	大田区	1	2026-03-05	0	t	1	f64ee76f-565f-4789-b874-f7d9df6b15f7
403	杉並区	杉並区	1	2026-03-05	0	t	1	f6728c45-e492-461e-898a-0f1dca410ff3
404	練馬区	練馬区	1	2026-03-05	0	t	1	b2edb1c2-afe5-40e4-b818-e18cdb006fb7
405	商品名	商品名	1	2026-03-05	0	t	1	37a3d32c-5b83-4b91-9f50-caa43d61747c
406	千代田区	千代田区	1	2026-03-05	0	t	1	bada1617-dfa3-4f24-a61c-9a6e65c377d1
407	世田谷区	世田谷区	1	2026-03-05	0	t	1	a5be31d5-e6af-454f-b4cb-2e99fcb19e86
408	渋谷区	渋谷区	1	2026-03-05	0	t	1	2d389cdd-00cc-439d-a57f-3f6b6eb7f2f2
409	豊島区	豊島区	1	2026-03-05	0	t	1	e9c73b81-1d32-4d28-9ff0-f2c91bd30ee5
410	北区	北区	1	2026-03-05	0	t	1	1a5b4bf5-b4f3-4180-ad44-0bff02138502
411	足立区	足立区	1	2026-03-05	0	t	1	c5fcebdc-96fd-4809-87b3-7e953ead8cf9
412	小平市	小平市	1	2026-03-05	0	t	1	a666cdc8-1126-4fb0-b439-c7ec44138330
413	東大和市	東大和市	1	2026-03-05	0	t	1	04ab3ec3-5a15-4783-88e1-8dbea1a4bf85
414	東久留米市	東久留米市	1	2026-03-05	0	t	1	19f7e086-9c3f-4326-a4c9-f7e36c8549ef
415	稲城市	稲城市	1	2026-03-05	0	t	1	e157b919-5a52-4543-ba5c-49048ac00072
416	札幌市	札幌市	1	2026-03-05	0	t	1	df2928d1-a350-4ad1-88d4-0e5ee727b4ef
417	函館市	函館市	1	2026-03-05	0	t	1	5daf1a4e-c20e-4367-8b6d-60d57285280e
418	旭川市	旭川市	1	2026-03-05	0	t	1	a868f07f-5ea3-474b-8966-ada70ac5e55e
419	苫小牧市	苫小牧市	1	2026-03-05	0	t	1	80f0bd60-083b-480b-bcaf-18c1d414df4a
420	稚内市	稚内市	1	2026-03-05	0	t	1	a6c14a2a-a412-4c50-a7de-471a6bc7abf5
421	小樽市	小樽市	1	2026-03-05	0	t	1	7b2d1e76-96bb-44f5-83c0-1ed75bd40285
422	釧路市市	釧路市市	1	2026-03-05	0	t	1	297bccbc-9196-4333-81b3-2e79d899ee91
423	室蘭市	室蘭市	1	2026-03-05	0	t	1	a0038f3c-2a86-4310-aee2-1665bd14d319
424	帯広市	帯広市	1	2026-03-05	0	t	1	b5577fef-62c4-4105-8700-2ed6e2b1de81
425	福島市	福島市	1	2026-03-05	0	t	1	87b4751b-c420-47c2-a993-c92b23a5b51d
426	東松島市	東松島市	1	2026-03-05	0	t	1	23a3c794-c147-41c9-a104-0b7477fe6df4
427	白河市	白河市	1	2026-03-05	0	t	1	0b407c36-8775-41c8-a0b3-45113cf7da59
428	青森市	青森市	1	2026-03-05	0	t	1	e9e5082b-0859-4067-a439-7e34f5c58e54
429	いわき市	いわき市	1	2026-03-05	0	t	1	73055ad1-2d5d-4132-bf8b-9d10de6fb85c
430	秋田市	秋田市	1	2026-03-05	0	t	1	b9b6b86d-52d9-4890-bbc7-0a505d784068
431	鶴岡市	鶴岡市	1	2026-03-05	0	t	1	2e5ddf8f-24f4-4e92-b569-06812d09dcf4
432	郡山市	郡山市	1	2026-03-05	0	t	1	41cb38e3-dad7-4308-abf6-7f80413c418b
433	山形県流域  下水道	山形県流域  下水道	1	2026-03-05	0	t	1	2cf7fe74-9efb-431a-8a0b-9a5f20ff2fa4
434	福島県流域  下水道	福島県流域  下水道	1	2026-03-05	0	t	1	badf649f-3fca-4d75-aad6-0e92da24d43b
435	弘前市	弘前市	1	2026-03-05	0	t	1	3aae777b-33d7-4ab6-8e28-2f321de5ae3f
436	十和田市	十和田市	1	2026-03-05	0	t	1	cc0391f0-ea9b-44e8-8a9b-fc0176d4ef83
437	七ヶ浜町	七ヶ浜町	1	2026-03-05	0	t	1	640aa632-bc7c-425f-9d9d-63364b6ae310
438	岩手県流域  下水道	岩手県流域  下水道	1	2026-03-05	0	t	1	d9a4e309-7046-4f44-9230-0e9162eab0ef
439	釜石市	釜石市	1	2026-03-05	0	t	1	045ff957-7936-41ff-bb8f-83c7030eaf8b
440	宮城県流域 下水道	宮城県流域 下水道	1	2026-03-05	0	t	1	f9571484-f77b-459f-aaff-e0fb99e578de
441	須賀川市	須賀川市	1	2026-03-05	0	t	1	80eb2ee7-ba37-46a0-a42d-0e1bf0f6685d
442	能代市	能代市	1	2026-03-05	0	t	1	bb8fa4c9-4370-4cfe-b00b-edad355fa8ef
443	新庄市	新庄市	1	2026-03-05	0	t	1	0b937260-3ac7-44ff-82b1-3bc5f5d9b4bd
444	喜多方市	喜多方市	1	2026-03-05	0	t	1	aed12891-0d0d-4551-9856-7c8e1884ae98
445	盛岡市	盛岡市	1	2026-03-05	0	t	1	a949507e-4e95-4d2e-9931-5bb9bdd67e18
446	宮古市	宮古市	1	2026-03-05	0	t	1	a6f145eb-1021-46c8-809d-3d82d0663777
447	宮城県流域下水道	宮城県流域下水道	1	2026-03-05	0	t	1	b78c2859-cd83-4e98-822f-cd8273cb5eda
448	南部町	南部町	1	2026-03-05	0	t	1	7286cfd6-0e20-4267-88ee-4f4b1f4a6091
449	山形市	山形市	1	2026-03-05	0	t	1	4f676ef5-0efb-4236-80b4-82d121296a20
450	滝沢市	滝沢市	1	2026-03-05	0	t	1	e43b6fca-5890-465d-b87d-4969870f1d95
451	水戸市	水戸市	1	2026-03-05	0	t	1	66e73301-0cc8-4242-bb23-515734ebb52b
452	さいたま市	さいたま市	1	2026-03-05	0	t	1	79017daf-b626-4fd9-8142-d3c5f293c75b
453	所沢市	所沢市	1	2026-03-05	0	t	1	2a0180e7-3f13-4bf6-8af2-d330ef4836e9
454	東京23区	東京23区	1	2026-03-05	0	t	1	af70dfc0-8eef-4f12-8c94-af8294a2092b
455	八王子市	八王子市	1	2026-03-05	0	t	1	b0cfd4ad-22af-4c3d-80fe-4eb7a9ca686e
456	横須賀市	横須賀市	1	2026-03-05	0	t	1	d70f7762-f92e-4fb2-a040-7a23aa05290e
457	つくば市	つくば市	1	2026-03-05	0	t	1	5070f210-af6f-4d69-9c33-011ee71efabb
458	足利市	足利市	1	2026-03-05	0	t	1	82ddcabf-95f3-4774-83b9-10383a603b1f
459	船橋市	船橋市	1	2026-03-05	0	t	1	7bf7d141-6e35-4dc8-a0f4-2848a931ce43
460	鎌ケ谷市	鎌ケ谷市	1	2026-03-05	0	t	1	ad8c3437-8247-4dcc-b12f-aec89ca69382
461	小平氏	小平氏	1	2026-03-05	0	t	1	0f84c8ce-1f52-4001-aace-b1bc20bf1fed
462	横浜市	横浜市	1	2026-03-05	0	t	1	35e6452a-de64-4062-9bb0-ec37e1850c21
463	宇都宮市	宇都宮市	1	2026-03-05	0	t	1	b69ab478-1857-41bf-b6d8-33dbc2d9c242
464	前橋市	前橋市	1	2026-03-05	0	t	1	b7988dab-caaa-4289-9d5c-a7195a0a686e
465	富岡市	富岡市	1	2026-03-05	0	t	1	f95fe174-ff2f-4af4-bcc0-c90ca7188d3e
466	熊谷市	熊谷市	1	2026-03-05	0	t	1	284d393f-ece5-453b-b68b-f50554973cbf
467	習志野市	習志野市	1	2026-03-05	0	t	1	7d3a9dc6-dd10-41e7-9464-5b8af45c0254
468	厚木市	厚木市	1	2026-03-05	0	t	1	30bf7206-98af-48e1-af00-ff80aae5eb15
469	埼玉県流域下水道局	埼玉県流域下水道局	1	2026-03-05	0	t	1	e9a92f43-ea85-48ff-aa76-002d08ec10f1
470	埼玉県流域下水道	埼玉県流域下水道	1	2026-03-05	0	t	1	110fcf26-abc8-470a-be4f-87f8bf1cf52c
471	小金井市	小金井市	1	2026-03-05	0	t	1	eaf9ce64-abd1-47a8-8484-7fef6fcc5b7c
472	川越市	川越市	1	2026-03-05	0	t	1	b8d7ef77-0d7f-46ad-8e4e-d82453c5dce5
473	大泉市	大泉市	1	2026-03-05	0	t	1	92a5eb9b-ca84-45a5-b6c8-be739bf6a391
474	越谷市	越谷市	1	2026-03-05	0	t	1	a66a0d21-626f-4b5b-9618-adcb4aabc3f0
475	戸田市	戸田市	1	2026-03-05	0	t	1	3dee7e77-cbaa-4fef-a17d-528e258dc558
476	市川市	市川市	1	2026-03-05	0	t	1	d4b64253-51d2-43e9-b32b-a37b39bb5827
477	群馬県流域 下水道	群馬県流域 下水道	1	2026-03-05	0	t	1	b892392a-0a15-452d-94c7-3de910d9586d
478	上尾氏	上尾氏	1	2026-03-05	0	t	1	8649b449-72dd-406d-b5bf-2d7a1f963fb6
479	川崎市	川崎市	1	2026-03-05	0	t	1	25bfc4f4-4be6-4ea0-a9a5-e92c3357aeb5
480	川口市	川口市	1	2026-03-05	0	t	1	1f9bb9a1-d6d7-4da3-9dc2-dc21e311ec26
481	羽生市	羽生市	1	2026-03-05	0	t	1	27cf5081-f808-4ab3-8441-e77ba4deccea
482	ふじみ野市	ふじみ野市	1	2026-03-05	0	t	1	8910ac54-ad62-4dee-ac8e-8b01ae03e49a
483	千葉市	千葉市	1	2026-03-05	0	t	1	d7d0ed42-5ac6-4899-9fe6-07660d73100f
484	袖ケ浦市	袖ケ浦市	1	2026-03-05	0	t	1	b6763371-d355-49e2-bc37-8230453df76c
485	国分寺市	国分寺市	1	2026-03-05	0	t	1	b9017972-d902-4bfa-8302-7d7150483412
486	多摩市	多摩市	1	2026-03-05	0	t	1	4747aac8-a0a5-4406-8023-7d3236379e3e
487	土浦市	土浦市	1	2026-03-05	0	t	1	694af921-de5c-44a2-b61f-033c4d6b1650
488	藤岡市	藤岡市	1	2026-03-05	0	t	1	e29bb37b-90d7-435c-8a8c-58537ca9e496
489	昭島市	昭島市	1	2026-03-05	0	t	1	1b602fb4-81f3-470f-97fc-bdad83963c0c
490	小田原市	小田原市	1	2026-03-05	0	t	1	9c3deb82-11ba-4526-8611-aae5b18970c3
491	日光市	日光市	1	2026-03-05	0	t	1	b9907af1-14a8-4e3f-a2b3-bbadf000d77b
492	草津町	草津町	1	2026-03-05	0	t	1	5ca60212-f81d-40ce-8fb4-1e1d6d54e98d
493	草加市	草加市	1	2026-03-05	0	t	1	11003704-d3ee-421b-822a-653bcfce6b6a
494	立川市	立川市	1	2026-03-05	0	t	1	7f9b10ac-da5f-4d9e-a1d5-6da66247fe19
495	栃木市	栃木市	1	2026-03-05	0	t	1	38c71970-582f-4dc2-8001-80f961e206b1
496	佐野市	佐野市	1	2026-03-05	0	t	1	8f81bf64-dc98-46c5-b6b4-4d91abdf8f90
497	みどり市	みどり市	1	2026-03-05	0	t	1	469981c6-a339-4b2d-8b4b-9326f314f05d
498	相模原市	相模原市	1	2026-03-05	0	t	1	0155238d-62f9-4073-88c1-8b2725a762ba
499	渋川市	渋川市	1	2026-03-05	0	t	1	81704281-bbe3-46d0-a959-719eef153d51
500	木更津市	木更津市	1	2026-03-05	0	t	1	e1f09b10-639a-444f-b85c-449bb898522d
501	松戸市	松戸市	1	2026-03-05	0	t	1	df8357f4-93ce-4849-be78-bb1c43cb04d1
502	日野市	日野市	1	2026-03-05	0	t	1	d0cc91ae-3953-4ceb-880c-0ff1acc1b619
503	藤沢市	藤沢市	1	2026-03-05	0	t	1	b4e1b956-9e46-45c4-a677-4e8c6e26dcbb
504	大和市	大和市	1	2026-03-05	0	t	1	52e03df0-0868-47b2-abac-39d702874cd6
505	座間市	座間市	1	2026-03-05	0	t	1	e85f275d-82bb-477a-a647-12e39fd25e6c
506	調布市	調布市	1	2026-03-05	0	t	1	6a199cd7-987e-4dc7-b525-9135498472cb
507	町田市	町田市	1	2026-03-05	0	t	1	a77f54e6-b58c-4db1-a312-2091b0472675
508	桜川市	桜川市	1	2026-03-05	0	t	1	c670738e-13c5-41ba-97b7-1926fda70eca
509	那須塩原市	那須塩原市	1	2026-03-05	0	t	1	8125ad07-b3f7-462a-8111-923f61e4ac80
510	川島町	川島町	1	2026-03-05	0	t	1	5c6a1384-4961-4ce6-a8a9-f85554e4b95a
511	館山市	館山市	1	2026-03-05	0	t	1	5c7f0385-e55b-409a-a9b5-dd594120c48c
512	市原市	市原市	1	2026-03-05	0	t	1	7540e266-32a6-476f-a9f9-90a641ff9803
513	国立市	国立市	1	2026-03-05	0	t	1	2c2d4517-be98-4222-9a98-d08d3343c75d
514	伊勢原市	伊勢原市	1	2026-03-05	0	t	1	be78f5e5-6896-42af-9889-03c758a91c03
515	東京都	東京都	1	2026-03-05	0	t	1	d49fe4f6-0d5d-4707-be6b-ccc000489ef9
516	桐生市	桐生市	1	2026-03-05	0	t	1	9a2f9846-c213-41f9-8350-5fe7aaf0f2fb
517	逗子市	逗子市	1	2026-03-05	0	t	1	8dd68c3d-98c0-4fee-8182-a41ce4668bf7
518	入間市	入間市	1	2026-03-05	0	t	1	6db4d87f-0d38-443f-8be3-3c197290a95b
519	深谷市	深谷市	1	2026-03-05	0	t	1	2ec543f8-fec5-4ce4-8209-702df5fdfc50
520	国分寺	国分寺	1	2026-03-05	0	t	1	d734ed30-3f6e-45b2-b6b9-d02a42dcc540
521	千葉県流域下水道	千葉県流域下水道	1	2026-03-05	0	t	1	aaf97960-8eb8-4e50-af7e-aa5be5ab6699
522	青梅市	青梅市	1	2026-03-05	0	t	1	23444506-9450-4bc7-8f67-d28a7c710e44
523	山北町	山北町	1	2026-03-05	0	t	1	8a17be7c-162e-4ca2-aeca-69ce0a5359bf
524	武蔵野市	武蔵野市	1	2026-03-05	0	t	1	cf848f05-dbf9-4291-b97c-559e31b4fd45
525	綾瀬市	綾瀬市	1	2026-03-05	0	t	1	70afe8f1-6dd3-4e05-a0e9-d2c2408d4eb4
\.


--
-- Data for Name: T_sales; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_sales" ("C_sales_id", "C_user_id", "C_sales_date", "C_cart") FROM stdin;
1	1	2026-03-02	f
2	1	2026-03-02	f
3	1	2026-03-02	t
\.


--
-- Data for Name: T_sales_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_sales_details" ("C_detail_id", "C_sales_id", "C_quantity", "C_price", "C_product_detail_id") FROM stdin;
1	1	1	100	1
2	2	1	100	1
3	3	1	100	2
\.


--
-- Data for Name: T_size; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_size" ("C_size_id", "C_width", "C_height", "C_depth") FROM stdin;
1	100.00	600.00	1.00
2	200.00	450.00	10.00
3	300.00	350.00	100.00
4	400.00	250.00	400.00
5	500.00	150.00	20.00
\.


--
-- Data for Name: T_tags; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_tags" ("C_tag_id", "C_categorie_id", "C_product_id") FROM stdin;
3	3	2
788	774	395
789	775	395
790	776	396
791	775	396
792	777	397
793	775	397
794	778	398
795	779	398
796	778	399
797	780	399
798	778	400
799	781	400
800	778	401
801	782	401
802	778	402
803	783	402
804	778	403
805	784	403
806	778	404
807	785	404
808	786	405
809	787	405
810	778	406
811	788	406
812	778	407
813	789	407
814	778	408
815	790	408
816	778	409
817	791	409
818	778	410
819	792	410
820	778	411
821	793	411
822	778	412
823	794	412
824	778	413
825	795	413
826	778	414
827	796	414
828	778	415
829	797	415
830	798	416
831	799	416
832	800	417
833	801	417
834	802	418
835	803	418
836	802	419
837	804	419
838	802	420
839	805	420
840	806	421
841	807	421
842	808	422
843	809	422
844	776	423
845	810	423
846	811	424
847	812	424
848	800	425
849	813	425
850	778	426
851	814	426
852	802	427
853	815	427
854	806	428
855	816	428
856	806	429
857	817	429
858	798	430
859	818	430
860	798	431
861	819	431
862	820	432
863	821	432
864	822	433
865	823	433
866	822	434
867	813	434
868	824	435
869	825	435
870	826	436
871	827	436
872	824	437
873	828	437
874	826	438
875	829	438
876	826	439
877	830	439
878	826	440
879	831	440
880	826	441
881	832	441
882	811	442
883	833	442
884	811	443
885	834	443
886	811	444
887	835	444
888	836	445
889	837	445
890	838	446
891	839	446
892	776	447
893	831	447
894	840	448
895	841	448
896	842	449
897	823	449
898	843	450
899	844	450
900	798	451
901	845	451
902	798	452
903	846	452
904	798	453
905	847	453
906	798	454
907	848	454
908	798	455
909	849	455
910	798	456
911	850	456
912	820	457
913	851	457
914	820	458
915	852	458
916	820	459
917	853	459
918	820	460
919	854	460
920	820	461
921	794	461
922	820	462
923	855	462
924	800	463
925	856	463
926	800	464
927	857	464
928	800	465
929	858	465
930	800	466
931	859	466
932	800	467
933	860	467
934	800	468
935	861	468
936	800	469
937	862	469
938	802	470
939	862	470
940	778	471
941	863	471
942	802	472
943	864	472
944	802	473
945	865	473
946	802	474
947	866	474
948	802	475
949	867	475
950	802	476
951	868	476
952	806	477
953	869	477
954	806	478
955	870	478
956	806	479
957	871	479
958	806	480
959	872	480
960	806	481
961	873	481
962	822	482
963	874	482
964	822	483
965	875	483
966	822	484
967	876	484
968	822	485
969	877	485
970	822	486
971	878	486
972	822	487
973	879	487
974	880	488
975	881	488
976	880	489
977	882	489
978	880	490
979	883	490
980	884	491
981	885	491
982	884	492
983	886	492
984	884	493
985	887	493
986	884	494
987	888	494
988	884	495
989	889	495
990	884	496
991	890	496
992	824	497
993	891	497
994	824	498
995	892	498
996	826	499
997	893	499
998	826	500
999	894	500
1000	826	501
1001	895	501
1002	826	502
1003	896	502
1004	826	503
1005	897	503
1006	826	504
1007	898	504
1008	826	505
1009	899	505
1010	826	506
1011	900	506
1012	826	507
1013	901	507
1014	826	508
1015	902	508
1016	811	509
1017	903	509
1018	811	510
1019	904	510
1020	811	511
1021	905	511
1022	811	512
1023	906	512
1024	811	513
1025	907	513
1026	811	514
1027	908	514
1028	836	515
1029	909	515
1030	910	516
1031	911	516
1032	910	517
1033	912	517
1034	776	518
1035	913	518
1036	914	519
1037	915	519
1038	914	520
1039	877	520
1040	916	521
1041	917	521
1042	916	522
1043	918	522
1044	919	523
1045	920	523
1046	921	524
1047	922	524
1048	921	525
1049	923	525
\.


--
-- Data for Name: T_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."T_users" ("C_user_id", "C_full_name", "C_nickname", "C_email", "C_password", "C_birth_date", "C_phone_number", "C_introduction", "C_like_delivery_company", "C_prefecture_id", "C_avator") FROM stdin;
1	\N	674g5i3x6l51ml4v8esq	test@test.jp	$2b$10$smf6u1Qd.cSqKfocmknsHO/2AfpEtjMJuBuyxcQtAukVD0FPvv1BC	\N	\N	\N	3	\N	default/userIcon1.png
\.


--
-- Name: T_categories_C_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_categories_C_categories_id_seq"', 923, true);


--
-- Name: T_delivery_company_C_company_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_delivery_company_C_company_id_seq"', 3, true);


--
-- Name: T_delivery_status_C_status_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_delivery_status_C_status_id_seq"', 3, true);


--
-- Name: T_favorites_C_favorite_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_favorites_C_favorite_id_seq"', 2, true);


--
-- Name: T_follows_C_follow_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_follows_C_follow_id_seq"', 1, false);


--
-- Name: T_items_C_item_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_items_C_item_id_seq"', 6, true);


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

SELECT pg_catalog.setval('public."T_product_details_C_product_detail_id_seq"', 2, true);


--
-- Name: T_products_C_product_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_products_C_product_id_seq"', 525, true);


--
-- Name: T_sales_C_sales_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_sales_C_sales_id_seq"', 3, true);


--
-- Name: T_sales_details_C_detail_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_sales_details_C_detail_id_seq"', 3, true);


--
-- Name: T_size_C_size_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_size_C_size_id_seq"', 5, true);


--
-- Name: T_tags_C_tag_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_tags_C_tag_id_seq"', 1049, true);


--
-- Name: T_users_C_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."T_users_C_user_id_seq"', 1, true);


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
-- Name: T_delivery T_delivery_C_sales_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_delivery"
    ADD CONSTRAINT "T_delivery_C_sales_id_unique" UNIQUE ("C_sales_id");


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
-- Name: T_products T_products_C_product_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_products"
    ADD CONSTRAINT "T_products_C_product_name_unique" UNIQUE ("C_product_name");


--
-- Name: T_products T_products_C_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_products"
    ADD CONSTRAINT "T_products_C_public_id_unique" UNIQUE ("C_public_id");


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
-- Name: T_favorites T_favorites_C_product_id_T_products_C_product_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."T_favorites"
    ADD CONSTRAINT "T_favorites_C_product_id_T_products_C_product_id_fk" FOREIGN KEY ("C_product_id") REFERENCES public."T_products"("C_product_id");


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

\unrestrict kWpuxP55QODq0sS2iNsBfRsdHiHC3MbfY1BD34yle98SnjuyzINeGZU0yluBdfP

--
-- Database "postgres" dump
--

\connect postgres

--
-- PostgreSQL database dump
--

\restrict m2cU5PhpbrWXYdFRzzafuOc5mKSKtv3sT6pJgcsTV1o8Q5LTlPqJjt1SrjyzApz

-- Dumped from database version 18.3 (Debian 18.3-1.pgdg13+1)
-- Dumped by pg_dump version 18.3 (Debian 18.3-1.pgdg13+1)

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

\unrestrict m2cU5PhpbrWXYdFRzzafuOc5mKSKtv3sT6pJgcsTV1o8Q5LTlPqJjt1SrjyzApz

--
-- PostgreSQL database cluster dump complete
--

