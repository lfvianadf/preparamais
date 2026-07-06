export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Role = 'admin' | 'preparador' | 'medico' | 'atleta'
export type Posicao =
  | 'Goleiro'
  | 'Zagueiro'
  | 'Lateral Direito'
  | 'Lateral Esquerdo'
  | 'Volante'
  | 'Meio-Campo'
  | 'Meia-Atacante'
  | 'Atacante'
  | 'Centroavante'
  | 'Ponta Direita'
  | 'Ponta Esquerda'
export type Categoria = 'Profissional' | 'Sub-23' | 'Sub-20' | 'Sub-17' | 'Sub-15'
export type PeDominante = 'Destro' | 'Canhoto' | 'Ambidestro'
export type TipoSessao = 'Treino' | 'Jogo' | 'Folga' | 'Reabilitação'
export type TipoQep = 'pre' | 'pos'
export type LocalPartida = 'Casa' | 'Fora' | 'Neutro'
export type ResultadoPartida = 'Vitória' | 'Empate' | 'Derrota'

export interface Database {
  public: {
    Tables: {
      torneios: {
        Row: {
          id: string
          clube_id: string
          nome: string
          temporada: number
          ativo: boolean
          created_at: string
        }
        Insert: {
          id?: string
          clube_id: string
          nome: string
          temporada?: number
          ativo?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['torneios']['Insert']>
        Relationships: []
      }
      config_formulario: {
        Row: {
          id: string
          clube_id: string
          tipo: 'pre' | 'pos'
          campo: string
          pergunta: string
          opcoes: string[]
          ordem: number
          ativo: boolean
          created_at: string
        }
        Insert: {
          id?: string
          clube_id: string
          tipo: 'pre' | 'pos'
          campo: string
          pergunta: string
          opcoes?: string[]
          ordem?: number
          ativo?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['config_formulario']['Insert']>
        Relationships: []
      }
      clubes: {
        Row: {
          id: string
          nome: string
          slug: string
          logo_url: string | null
          plano: 'free' | 'starter' | 'pro' | 'elite'
          created_at: string
        }
        Insert: {
          id?: string
          nome: string
          slug: string
          logo_url?: string | null
          plano?: 'free' | 'starter' | 'pro' | 'elite'
        }
        Update: Partial<Database['public']['Tables']['clubes']['Insert']>
        Relationships: []
      }
      usuarios: {
        Row: {
          id: string
          clube_id: string
          nome: string
          email: string
          role: Role
          created_at: string
        }
        Insert: {
          id: string
          clube_id: string
          nome: string
          email: string
          role?: Role
        }
        Update: Partial<Database['public']['Tables']['usuarios']['Insert']>
        Relationships: []
      }
      atletas: {
        Row: {
          id: string
          clube_id: string
          usuario_id: string | null
          nome_completo: string
          nome_profissional: string
          posicao: Posicao
          categoria: Categoria
          pe_dominante: PeDominante | null
          data_nascimento: string | null
          estatura_m: number | null
          foto_url: string | null
          temporada: number
          ativo: boolean
          created_at: string
        }
        Insert: {
          id?: string
          clube_id: string
          usuario_id?: string | null
          nome_completo: string
          nome_profissional: string
          posicao: Posicao
          categoria?: Categoria
          pe_dominante?: PeDominante | null
          data_nascimento?: string | null
          estatura_m?: number | null
          foto_url?: string | null
          temporada?: number
          ativo?: boolean
        }
        Update: Partial<Database['public']['Tables']['atletas']['Insert']>
        Relationships: []
      }
      sessoes_treino: {
        Row: {
          id: string
          clube_id: string
          data: string
          tipo: TipoSessao
          nome_sessao: string | null
          campeonato: string | null
          atividade: string | null
          grupo: string | null
          temporada: number
          created_at: string
        }
        Insert: {
          id?: string
          clube_id: string
          data: string
          tipo: TipoSessao
          nome_sessao?: string | null
          campeonato?: string | null
          atividade?: string | null
          grupo?: string | null
          temporada?: number
        }
        Update: Partial<Database['public']['Tables']['sessoes_treino']['Insert']>
        Relationships: []
      }
      cargas_diarias: {
        Row: {
          id: string
          atleta_id: string
          sessao_id: string
          tempo_min: number
          pse: number
          carga_diaria: number | null
          created_at: string
        }
        Insert: {
          id?: string
          atleta_id: string
          sessao_id: string
          tempo_min: number
          pse: number
        }
        Update: Partial<Database['public']['Tables']['cargas_diarias']['Insert']>
        Relationships: []
      }
      qep_respostas: {
        Row: {
          id: string
          atleta_id: string
          data: string
          tipo: TipoQep
          fadiga: number
          qualidade_sono: number
          dor_muscular_geral: number
          nivel_estresse: number
          humor: number
          soma_wbs: number | null
          regiao_dor: string | null
          intensidade_dor: number | null
          recuperacao: number | null
          created_at: string
        }
        Insert: {
          id?: string
          atleta_id: string
          data: string
          tipo?: TipoQep
          fadiga: number
          qualidade_sono: number
          dor_muscular_geral: number
          nivel_estresse: number
          humor: number
          regiao_dor?: string | null
          intensidade_dor?: number | null
          recuperacao?: number | null
        }
        Update: Partial<Database['public']['Tables']['qep_respostas']['Insert']>
        Relationships: []
      }
      gps_dados: {
        Row: {
          id: string
          atleta_id: string
          sessao_id: string
          minutagem_efetiva: number | null
          minutagem_total: number | null
          distance_km: number | null
          distancia_m_min: number | null
          dist_alta_intensidade_m: number | null
          sprints: number | null
          top_speed_kmh: number | null
          vel_maxima_pct: number | null
          acc: number | null
          dcc: number | null
          power_plays: number | null
          impacts: number | null
          acoes_intensas: number | null
          player_load: number | null
          zone4_m: number | null
          zone5_m: number | null
          acoes_sprint_ai: number | null
          created_at: string
        }
        Insert: {
          id?: string
          atleta_id: string
          sessao_id: string
          minutagem_efetiva?: number | null
          minutagem_total?: number | null
          distance_km?: number | null
          distancia_m_min?: number | null
          dist_alta_intensidade_m?: number | null
          sprints?: number | null
          top_speed_kmh?: number | null
          vel_maxima_pct?: number | null
          acc?: number | null
          dcc?: number | null
          power_plays?: number | null
          impacts?: number | null
          acoes_intensas?: number | null
          player_load?: number | null
          zone4_m?: number | null
          zone5_m?: number | null
          acoes_sprint_ai?: number | null
        }
        Update: Partial<Database['public']['Tables']['gps_dados']['Insert']>
        Relationships: []
      }
      avaliacoes_fisicas: {
        Row: {
          id: string
          atleta_id: string
          data_coleta: string
          numero_avaliacao: number
          temporada: number
          peso_kg: number | null
          estatura_m: number | null
          imc: number | null
          gordura_pct: number | null
          massa_magra_pct: number | null
          peso_muscular_kg: number | null
          peso_gordura_kg: number | null
          peso_osseo_kg: number | null
          peso_residual_kg: number | null
          peso_ideal_kg: number | null
          dc_subescapular: number | null
          dc_tricipital: number | null
          dc_supra_iliaca: number | null
          dc_abdominal: number | null
          soma_dobras: number | null
          punho_mm: number | null
          femur_mm: number | null
          sj_cm: number | null
          cmj_cm: number | null
          cmj_potencia_w: number | null
          cmj_potencia_w_kg: number | null
          cmj_tempo_solo_ms: number | null
          cmj_tempo_voo_ms: number | null
          carga_otima_kg: number | null
          forca_ext_e_kg: number | null
          forca_ext_d_kg: number | null
          forca_flex_e_kg: number | null
          forca_flex_d_kg: number | null
          assimetria_quad_pct: number | null
          assimetria_post_pct: number | null
          relacao_iq_e_pct: number | null
          relacao_iq_d_pct: number | null
          forca_adu_e_kg: number | null
          forca_adu_d_kg: number | null
          assimetria_adu_pct: number | null
          y_test_mid: number | null
          y_test_mie: number | null
          y_test_pct: number | null
          single_hop_mid: number | null
          single_hop_mie: number | null
          single_hop_pct: number | null
          triple_hop_mid: number | null
          triple_hop_mie: number | null
          triple_hop_pct: number | null
          cross_hop_mid: number | null
          cross_hop_mie: number | null
          cross_hop_pct: number | null
          slb_test_mid: number | null
          slb_test_mie: number | null
          slb_test_pct: number | null
          flex_tornozelo_e: number | null
          flex_tornozelo_d: number | null
          flex_quadril: number | null
          velocidade_10m: number | null
          velocidade_20m: number | null
          velocidade_30m: number | null
          t_car: number | null
          soccer_test: number | null
          agility_505: number | null
          created_at: string
        }
        Insert: {
          id?: string
          atleta_id: string
          data_coleta: string
          numero_avaliacao: number
          temporada: number
          peso_kg?: number | null
          estatura_m?: number | null
          imc?: number | null
          gordura_pct?: number | null
          massa_magra_pct?: number | null
          peso_muscular_kg?: number | null
          peso_gordura_kg?: number | null
          peso_osseo_kg?: number | null
          peso_residual_kg?: number | null
          peso_ideal_kg?: number | null
          dc_subescapular?: number | null
          dc_tricipital?: number | null
          dc_supra_iliaca?: number | null
          dc_abdominal?: number | null
          soma_dobras?: number | null
          punho_mm?: number | null
          femur_mm?: number | null
          sj_cm?: number | null
          cmj_cm?: number | null
          cmj_potencia_w?: number | null
          cmj_potencia_w_kg?: number | null
          cmj_tempo_solo_ms?: number | null
          cmj_tempo_voo_ms?: number | null
          carga_otima_kg?: number | null
          forca_ext_e_kg?: number | null
          forca_ext_d_kg?: number | null
          forca_flex_e_kg?: number | null
          forca_flex_d_kg?: number | null
          assimetria_quad_pct?: number | null
          assimetria_post_pct?: number | null
          relacao_iq_e_pct?: number | null
          relacao_iq_d_pct?: number | null
          forca_adu_e_kg?: number | null
          forca_adu_d_kg?: number | null
          assimetria_adu_pct?: number | null
          y_test_mid?: number | null
          y_test_mie?: number | null
          y_test_pct?: number | null
          single_hop_mid?: number | null
          single_hop_mie?: number | null
          single_hop_pct?: number | null
          triple_hop_mid?: number | null
          triple_hop_mie?: number | null
          triple_hop_pct?: number | null
          cross_hop_mid?: number | null
          cross_hop_mie?: number | null
          cross_hop_pct?: number | null
          slb_test_mid?: number | null
          slb_test_mie?: number | null
          slb_test_pct?: number | null
          flex_tornozelo_e?: number | null
          flex_tornozelo_d?: number | null
          flex_quadril?: number | null
          velocidade_10m?: number | null
          velocidade_20m?: number | null
          velocidade_30m?: number | null
          t_car?: number | null
          soccer_test?: number | null
          agility_505?: number | null
        }
        Update: Partial<Database['public']['Tables']['avaliacoes_fisicas']['Insert']>
        Relationships: []
      }
      metas_posicao: {
        Row: {
          id: string
          clube_id: string
          posicao: string
          distance_km: number | null
          dist_alta_int_m: number | null
          sprints: number | null
          acoes_intensas: number | null
          zone5_m: number | null
          temporada: number
          created_at: string
        }
        Insert: {
          id?: string
          clube_id: string
          posicao: string
          distance_km?: number | null
          dist_alta_int_m?: number | null
          sprints?: number | null
          acoes_intensas?: number | null
          zone5_m?: number | null
          temporada?: number
        }
        Update: Partial<Database['public']['Tables']['metas_posicao']['Insert']>
        Relationships: []
      }
      estatisticas_partidas: {
        Row: {
          id: string
          atleta_id: string
          temporada: number
          jogos: number
          gols: number
          assistencias: number
          cartoes_amarelos: number
          cartoes_vermelhos: number
          created_at: string
        }
        Insert: {
          id?: string
          atleta_id: string
          temporada?: number
          jogos?: number
          gols?: number
          assistencias?: number
          cartoes_amarelos?: number
          cartoes_vermelhos?: number
        }
        Update: Partial<Database['public']['Tables']['estatisticas_partidas']['Insert']>
        Relationships: []
      }
      partidas: {
        Row: {
          id: string
          clube_id: string
          sessao_id: string | null
          data: string
          adversario: string
          local: LocalPartida
          campeonato: string | null
          resultado: ResultadoPartida | null
          gols_marcados: number
          gols_sofridos: number
          temporada: number
          created_at: string
        }
        Insert: {
          id?: string
          clube_id: string
          sessao_id?: string | null
          data: string
          adversario: string
          local?: LocalPartida
          campeonato?: string | null
          resultado?: ResultadoPartida | null
          gols_marcados?: number
          gols_sofridos?: number
          temporada?: number
        }
        Update: Partial<Database['public']['Tables']['partidas']['Insert']>
        Relationships: []
      }
      estatisticas_atleta_partida: {
        Row: {
          id: string
          partida_id: string
          atleta_id: string
          minutos_jogados: number
          titular: boolean
          gols: number
          assistencias: number
          cartoes_amarelos: number
          cartoes_vermelhos: number
          created_at: string
        }
        Insert: {
          id?: string
          partida_id: string
          atleta_id: string
          minutos_jogados?: number
          titular?: boolean
          gols?: number
          assistencias?: number
          cartoes_amarelos?: number
          cartoes_vermelhos?: number
        }
        Update: Partial<Database['public']['Tables']['estatisticas_atleta_partida']['Insert']>
        Relationships: []
      }
    }
    /**
     * As views abaixo não puderam ser introspectadas via `supabase gen types`
     * neste ambiente (sem project-id/credenciais) — os campos foram inferidos
     * a partir do uso descrito em ALTERACOES.md. Reconciliar com o resultado
     * real do CLI quando disponível.
     */
    Views: {
      v_base_semanal: {
        Row: {
          atleta_id: string
          nome_profissional: string
          posicao: Posicao
          semana_inicio: string
          carga_semanal: number | null
        }
        Relationships: []
      }
      v_acwr: {
        Row: {
          atleta_id: string
          nome_profissional: string
          posicao: Posicao
          semana_inicio: string
          carga_semanal: number | null
          monotonia: number | null
          strain: number | null
          acwr: number | null
        }
        Relationships: []
      }
      v_minutagem_atleta: {
        Row: {
          atleta_id: string
          nome_profissional: string
          posicao: Posicao
          temporada: number
          jogos: number
          minutos: number
          titularidades: number
          gols: number
          assistencias: number
          cartoes_amarelos: number
          cartoes_vermelhos: number
        }
        Relationships: []
      }
      v_gps_metas_individuais: {
        Row: {
          atleta_id: string
          nome_profissional: string
          posicao: Posicao
          sessao_id: string
          data: string
          distance_km: number | null
          distance_km_meta: number | null
          dist_alta_intensidade_m: number | null
          dist_alta_int_m_meta: number | null
          sprints: number | null
          sprints_meta: number | null
          acoes_intensas: number | null
          acoes_intensas_meta: number | null
          top_speed_kmh: number | null
          player_load: number | null
        }
        Relationships: []
      }
    }
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
