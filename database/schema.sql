--
-- PostgreSQL database dump
--

\restrict wHdmtDVixg6yDLrNKdQ6dHxKWndRlJDaQlcJ88aneTBuPYlGI76QvrrH3R9ajI3

-- Dumped from database version 15.15
-- Dumped by pg_dump version 15.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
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
-- Name: asistentes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.asistentes (
    id integer NOT NULL,
    evento_id integer NOT NULL,
    staff_id integer NOT NULL,
    nombre character varying(255),
    rut character varying(20) NOT NULL,
    asistio boolean DEFAULT false,
    asistio_en timestamp without time zone,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    actualizado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_asistentes_rut_no_vacio CHECK (btrim(rut) <> '')
);


--
-- Name: asistentes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.asistentes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: asistentes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.asistentes_id_seq OWNED BY public.asistentes.id;


--
-- Name: evento; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.evento (
    id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    descripcion text,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    actualizado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: evento_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.evento_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: evento_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.evento_id_seq OWNED BY public.evento.id;


--
-- Name: staff; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff (
    id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    actualizado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    usuario_id integer
);


--
-- Name: staff_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.staff_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: staff_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.staff_id_seq OWNED BY public.staff.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    correo character varying(255) NOT NULL,
    contrasena_hash text NOT NULL,
    rol character varying(20) DEFAULT 'staff'::character varying NOT NULL,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    actualizado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    debe_cambiar_contrasena boolean DEFAULT false NOT NULL,
    CONSTRAINT chk_usuarios_rol CHECK (((rol)::text = ANY ((ARRAY['admin'::character varying, 'staff'::character varying])::text[])))
);


--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: asistentes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asistentes ALTER COLUMN id SET DEFAULT nextval('public.asistentes_id_seq'::regclass);


--
-- Name: evento id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evento ALTER COLUMN id SET DEFAULT nextval('public.evento_id_seq'::regclass);


--
-- Name: staff id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff ALTER COLUMN id SET DEFAULT nextval('public.staff_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Name: asistentes asistentes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asistentes
    ADD CONSTRAINT asistentes_pkey PRIMARY KEY (id);


--
-- Name: evento evento_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evento
    ADD CONSTRAINT evento_pkey PRIMARY KEY (id);


--
-- Name: staff staff_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_pkey PRIMARY KEY (id);


--
-- Name: staff staff_usuario_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_usuario_id_key UNIQUE (usuario_id);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: idx_asistentes_evento_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_asistentes_evento_id ON public.asistentes USING btree (evento_id);

CREATE UNIQUE INDEX idx_asistentes_evento_rut ON public.asistentes (
    evento_id,
    upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
);


--
-- Name: idx_asistentes_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_asistentes_nombre ON public.asistentes USING btree (nombre);


--
-- Name: idx_asistentes_staff_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_asistentes_staff_id ON public.asistentes USING btree (staff_id);


--
-- Name: idx_staff_nombre_lower; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_staff_nombre_lower ON public.staff USING btree (lower((nombre)::text));


--
-- Name: idx_usuarios_correo_lower; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_usuarios_correo_lower ON public.usuarios USING btree (lower((correo)::text));


--
-- Name: asistentes fk_asistentes_evento; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asistentes
    ADD CONSTRAINT fk_asistentes_evento FOREIGN KEY (evento_id) REFERENCES public.evento(id) ON DELETE CASCADE;


--
-- Name: asistentes fk_asistentes_staff; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asistentes
    ADD CONSTRAINT fk_asistentes_staff FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE RESTRICT;


--
-- Name: staff fk_staff_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT fk_staff_usuario FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict wHdmtDVixg6yDLrNKdQ6dHxKWndRlJDaQlcJ88aneTBuPYlGI76QvrrH3R9ajI3

