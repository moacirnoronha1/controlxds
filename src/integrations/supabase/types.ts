export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ajustes_estoque: {
        Row: {
          created_at: string
          decidido_em: string | null
          decidido_por: string | null
          decisao_motivo: string | null
          id: string
          local_id: string | null
          lote_id: string | null
          motivo: string | null
          produto_id: string
          quantidade: number
          saldo_antes: number | null
          saldo_depois: number | null
          solicitado_por: string | null
          status: Database["public"]["Enums"]["ajuste_status"]
          tipo: Database["public"]["Enums"]["ajuste_tipo"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decisao_motivo?: string | null
          id?: string
          local_id?: string | null
          lote_id?: string | null
          motivo?: string | null
          produto_id: string
          quantidade: number
          saldo_antes?: number | null
          saldo_depois?: number | null
          solicitado_por?: string | null
          status?: Database["public"]["Enums"]["ajuste_status"]
          tipo: Database["public"]["Enums"]["ajuste_tipo"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decisao_motivo?: string | null
          id?: string
          local_id?: string | null
          lote_id?: string | null
          motivo?: string | null
          produto_id?: string
          quantidade?: number
          saldo_antes?: number | null
          saldo_depois?: number | null
          solicitado_por?: string | null
          status?: Database["public"]["Enums"]["ajuste_status"]
          tipo?: Database["public"]["Enums"]["ajuste_tipo"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ajustes_estoque_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_estoque_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_estoque_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      amostragem_itens: {
        Row: {
          amostragem_id: string
          categoria: string | null
          contagem_fisica: number | null
          created_at: string
          diferenca: number | null
          estoque_sistema: number
          id: string
          local_nome: string | null
          observacao: string | null
          produto_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amostragem_id: string
          categoria?: string | null
          contagem_fisica?: number | null
          created_at?: string
          diferenca?: number | null
          estoque_sistema?: number
          id?: string
          local_nome?: string | null
          observacao?: string | null
          produto_id: string
          updated_at?: string
        }
        Update: {
          amostragem_id?: string
          categoria?: string | null
          contagem_fisica?: number | null
          created_at?: string
          diferenca?: number | null
          estoque_sistema?: number
          id?: string
          local_nome?: string | null
          observacao?: string | null
          produto_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "amostragem_itens_amostragem_id_fkey"
            columns: ["amostragem_id"]
            isOneToOne: false
            referencedRelation: "amostragens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "amostragem_itens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      amostragens: {
        Row: {
          created_at: string
          data: string
          fechado_em: string | null
          id: string
          local_id: string | null
          observacao: string | null
          responsavel: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: string
          fechado_em?: string | null
          id?: string
          local_id?: string | null
          observacao?: string | null
          responsavel?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: string
          fechado_em?: string | null
          id?: string
          local_id?: string | null
          observacao?: string | null
          responsavel?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "amostragens_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_estoque"
            referencedColumns: ["id"]
          },
        ]
      }
      api_acessos: {
        Row: {
          chave_id: string | null
          created_at: string
          id: number
          linhas: number
          parametros: NonNullable<Json>
          recurso: string
          status: number
        }
        ComputedFields: never
        Insert: {
          chave_id?: string | null
          created_at?: string
          id?: never
          linhas?: number
          parametros?: NonNullable<Json>
          recurso: string
          status: number
        }
        Update: {
          chave_id?: string | null
          created_at?: string
          id?: never
          linhas?: number
          parametros?: NonNullable<Json>
          recurso?: string
          status?: number
        }
        Relationships: [
          {
            foreignKeyName: "api_acessos_chave_id_fkey"
            columns: ["chave_id"]
            isOneToOne: false
            referencedRelation: "api_chaves"
            referencedColumns: ["id"]
          },
        ]
      }
      api_chaves: {
        Row: {
          chave_hash: string
          created_at: string
          criada_por: string
          id: string
          nome: string
          prefixo: string
          revogada_em: string | null
          revogada_por: string | null
          ultimo_uso: string | null
        }
        ComputedFields: never
        Insert: {
          chave_hash: string
          created_at?: string
          criada_por?: string
          id?: string
          nome?: string
          prefixo: string
          revogada_em?: string | null
          revogada_por?: string | null
          ultimo_uso?: string | null
        }
        Update: {
          chave_hash?: string
          created_at?: string
          criada_por?: string
          id?: string
          nome?: string
          prefixo?: string
          revogada_em?: string | null
          revogada_por?: string | null
          ultimo_uso?: string | null
        }
        Relationships: []
      }
      avarias: {
        Row: {
          arquivado_em: string | null
          arquivado_por: string | null
          barco: string | null
          chk_aguardando: boolean
          chk_aprovado: boolean
          chk_comunicado: boolean
          chk_descontado: boolean
          chk_evidencia: boolean
          chk_recusado: boolean
          chk_registrada: boolean
          chk_resolvido: boolean
          created_at: string
          dado_teste: boolean
          data: string
          id: string
          local_id: string | null
          lote_id: string | null
          manifesto: string | null
          momento: Database["public"]["Enums"]["avaria_momento"]
          motivo: string | null
          observacao: string | null
          produto_id: string
          quantidade: number
          quantidade_aproveitada: number | null
          quantidade_avariada: number | null
          quantidade_prevista: number | null
          quantidade_recebida: number | null
          responsavel: string | null
          status: Database["public"]["Enums"]["avaria_status"]
          tipo: Database["public"]["Enums"]["avaria_tipo"]
          updated_at: string
          valor_estimado: number | null
        }
        ComputedFields: never
        Insert: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          barco?: string | null
          chk_aguardando?: boolean
          chk_aprovado?: boolean
          chk_comunicado?: boolean
          chk_descontado?: boolean
          chk_evidencia?: boolean
          chk_recusado?: boolean
          chk_registrada?: boolean
          chk_resolvido?: boolean
          created_at?: string
          dado_teste?: boolean
          data?: string
          id?: string
          local_id?: string | null
          lote_id?: string | null
          manifesto?: string | null
          momento: Database["public"]["Enums"]["avaria_momento"]
          motivo?: string | null
          observacao?: string | null
          produto_id: string
          quantidade?: number
          quantidade_aproveitada?: number | null
          quantidade_avariada?: number | null
          quantidade_prevista?: number | null
          quantidade_recebida?: number | null
          responsavel?: string | null
          status?: Database["public"]["Enums"]["avaria_status"]
          tipo: Database["public"]["Enums"]["avaria_tipo"]
          updated_at?: string
          valor_estimado?: number | null
        }
        Update: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          barco?: string | null
          chk_aguardando?: boolean
          chk_aprovado?: boolean
          chk_comunicado?: boolean
          chk_descontado?: boolean
          chk_evidencia?: boolean
          chk_recusado?: boolean
          chk_registrada?: boolean
          chk_resolvido?: boolean
          created_at?: string
          dado_teste?: boolean
          data?: string
          id?: string
          local_id?: string | null
          lote_id?: string | null
          manifesto?: string | null
          momento?: Database["public"]["Enums"]["avaria_momento"]
          motivo?: string | null
          observacao?: string | null
          produto_id?: string
          quantidade?: number
          quantidade_aproveitada?: number | null
          quantidade_avariada?: number | null
          quantidade_prevista?: number | null
          quantidade_recebida?: number | null
          responsavel?: string | null
          status?: Database["public"]["Enums"]["avaria_status"]
          tipo?: Database["public"]["Enums"]["avaria_tipo"]
          updated_at?: string
          valor_estimado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "avarias_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avarias_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avarias_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      emprestimos: {
        Row: {
          arquivado_em: string | null
          arquivado_por: string | null
          created_at: string
          dado_teste: boolean
          data_devolucao: string | null
          data_emprestimo: string
          destino: string | null
          id: string
          local_id: string | null
          lote_id: string | null
          observacao: string | null
          origem: string | null
          previsao_devolucao: string | null
          produto_id: string | null
          produto_nome: string
          quantidade: number
          responsavel: string | null
          status: Database["public"]["Enums"]["emprestimo_status"]
          tipo: Database["public"]["Enums"]["emprestimo_tipo"]
          unidade_medida: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          created_at?: string
          dado_teste?: boolean
          data_devolucao?: string | null
          data_emprestimo?: string
          destino?: string | null
          id?: string
          local_id?: string | null
          lote_id?: string | null
          observacao?: string | null
          origem?: string | null
          previsao_devolucao?: string | null
          produto_id?: string | null
          produto_nome: string
          quantidade: number
          responsavel?: string | null
          status?: Database["public"]["Enums"]["emprestimo_status"]
          tipo: Database["public"]["Enums"]["emprestimo_tipo"]
          unidade_medida?: string | null
          updated_at?: string
        }
        Update: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          created_at?: string
          dado_teste?: boolean
          data_devolucao?: string | null
          data_emprestimo?: string
          destino?: string | null
          id?: string
          local_id?: string | null
          lote_id?: string | null
          observacao?: string | null
          origem?: string | null
          previsao_devolucao?: string | null
          produto_id?: string | null
          produto_nome?: string
          quantidade?: number
          responsavel?: string | null
          status?: Database["public"]["Enums"]["emprestimo_status"]
          tipo?: Database["public"]["Enums"]["emprestimo_tipo"]
          unidade_medida?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "emprestimos_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emprestimos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emprestimos_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      entrada_alteracoes: {
        Row: {
          alterado_por: string
          cargo: Database["public"]["Enums"]["user_cargo"]
          created_at: string
          dados_antes: NonNullable<Json>
          dados_depois: NonNullable<Json>
          id: string
          lote_id: string
        }
        ComputedFields: never
        Insert: {
          alterado_por: string
          cargo: Database["public"]["Enums"]["user_cargo"]
          created_at?: string
          dados_antes: NonNullable<Json>
          dados_depois: NonNullable<Json>
          id?: string
          lote_id: string
        }
        Update: {
          alterado_por?: string
          cargo?: Database["public"]["Enums"]["user_cargo"]
          created_at?: string
          dados_antes?: NonNullable<Json>
          dados_depois?: NonNullable<Json>
          id?: string
          lote_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entrada_alteracoes_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      followup_acoes: {
        Row: {
          created_at: string
          id: string
          observacao: string
          prazo: string
          prioridade: string
          responsavel_id: string
          responsavel_nome: string
          reuniao_id: string | null
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          observacao?: string
          prazo: string
          prioridade?: string
          responsavel_id: string
          responsavel_nome?: string
          reuniao_id?: string | null
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          observacao?: string
          prazo?: string
          prioridade?: string
          responsavel_id?: string
          responsavel_nome?: string
          reuniao_id?: string | null
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "followup_acoes_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "followup_acoes_reuniao_id_fkey"
            columns: ["reuniao_id"]
            isOneToOne: false
            referencedRelation: "reunioes"
            referencedColumns: ["id"]
          },
        ]
      }
      followup_historico: {
        Row: {
          acao_id: string | null
          antes: Json | null
          autor: string
          created_at: string
          depois: NonNullable<Json>
          evento: string
          id: string
          reuniao_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao_id?: string | null
          antes?: Json | null
          autor: string
          created_at?: string
          depois: NonNullable<Json>
          evento: string
          id?: string
          reuniao_id?: string | null
        }
        Update: {
          acao_id?: string | null
          antes?: Json | null
          autor?: string
          created_at?: string
          depois?: NonNullable<Json>
          evento?: string
          id?: string
          reuniao_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "followup_historico_acao_id_fkey"
            columns: ["acao_id"]
            isOneToOne: false
            referencedRelation: "followup_acoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "followup_historico_reuniao_id_fkey"
            columns: ["reuniao_id"]
            isOneToOne: false
            referencedRelation: "reunioes"
            referencedColumns: ["id"]
          },
        ]
      }
      inventario_itens: {
        Row: {
          contado_em: string | null
          contado_por: string | null
          contagem_fisica: number | null
          created_at: string
          diferenca: number | null
          estoque_sistema: number
          id: string
          inventario_id: string
          observacao: string | null
          produto_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contado_em?: string | null
          contado_por?: string | null
          contagem_fisica?: number | null
          created_at?: string
          diferenca?: never
          estoque_sistema?: number
          id?: string
          inventario_id: string
          observacao?: string | null
          produto_id: string
          updated_at?: string
        }
        Update: {
          contado_em?: string | null
          contado_por?: string | null
          contagem_fisica?: number | null
          created_at?: string
          diferenca?: never
          estoque_sistema?: number
          id?: string
          inventario_id?: string
          observacao?: string | null
          produto_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventario_itens_inventario_id_fkey"
            columns: ["inventario_id"]
            isOneToOne: false
            referencedRelation: "inventarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_itens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      inventarios: {
        Row: {
          arquivado_em: string | null
          arquivado_por: string | null
          categoria: string | null
          created_at: string
          criado_por: string | null
          dado_teste: boolean
          fechado_em: string | null
          fechado_por: string | null
          id: string
          observacao: string | null
          referencia: string
          status: Database["public"]["Enums"]["inventario_status"]
          tipo: Database["public"]["Enums"]["inventario_tipo"]
          titulo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          categoria?: string | null
          created_at?: string
          criado_por?: string | null
          dado_teste?: boolean
          fechado_em?: string | null
          fechado_por?: string | null
          id?: string
          observacao?: string | null
          referencia?: string
          status?: Database["public"]["Enums"]["inventario_status"]
          tipo?: Database["public"]["Enums"]["inventario_tipo"]
          titulo?: string | null
          updated_at?: string
        }
        Update: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          categoria?: string | null
          created_at?: string
          criado_por?: string | null
          dado_teste?: boolean
          fechado_em?: string | null
          fechado_por?: string | null
          id?: string
          observacao?: string | null
          referencia?: string
          status?: Database["public"]["Enums"]["inventario_status"]
          tipo?: Database["public"]["Enums"]["inventario_tipo"]
          titulo?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      locais_estoque: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      lotes: {
        Row: {
          chave_idempotencia: string | null
          created_at: string
          custo_unitario: number | null
          fornecedor: string | null
          id: string
          local_id: string
          observacao: string | null
          produto_id: string
          quantidade_inicial: number
          saldo: number
          updated_at: string
          validade: string | null
        }
        ComputedFields: never
        Insert: {
          chave_idempotencia?: string | null
          created_at?: string
          custo_unitario?: number | null
          fornecedor?: string | null
          id?: string
          local_id: string
          observacao?: string | null
          produto_id: string
          quantidade_inicial: number
          saldo: number
          updated_at?: string
          validade?: string | null
        }
        Update: {
          chave_idempotencia?: string | null
          created_at?: string
          custo_unitario?: number | null
          fornecedor?: string | null
          id?: string
          local_id?: string
          observacao?: string | null
          produto_id?: string
          quantidade_inicial?: number
          saldo?: number
          updated_at?: string
          validade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lotes_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lotes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      movimentacoes: {
        Row: {
          barco: string | null
          created_at: string
          data_movimentacao: string
          fornecedor: string | null
          id: string
          local_id: string | null
          lote_id: string | null
          observacao: string | null
          produto_id: string
          quantidade: number
          responsavel: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          barco?: string | null
          created_at?: string
          data_movimentacao?: string
          fornecedor?: string | null
          id?: string
          local_id?: string | null
          lote_id?: string | null
          observacao?: string | null
          produto_id: string
          quantidade: number
          responsavel?: string | null
          tipo: string
        }
        Update: {
          barco?: string | null
          created_at?: string
          data_movimentacao?: string
          fornecedor?: string | null
          id?: string
          local_id?: string | null
          lote_id?: string | null
          observacao?: string | null
          produto_id?: string
          quantidade?: number
          responsavel?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimentacoes_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      notas_fiscais: {
        Row: {
          chave: string
          cnpj: string | null
          created_at: string
          data_emissao: string | null
          fornecedor: string | null
          id: string
          numero: string | null
          observacao: string | null
          responsavel: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          cnpj?: string | null
          created_at?: string
          data_emissao?: string | null
          fornecedor?: string | null
          id?: string
          numero?: string | null
          observacao?: string | null
          responsavel?: string | null
          updated_at?: string
        }
        Update: {
          chave?: string
          cnpj?: string | null
          created_at?: string
          data_emissao?: string | null
          fornecedor?: string | null
          id?: string
          numero?: string | null
          observacao?: string | null
          responsavel?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      produto_solicitacoes: {
        Row: {
          created_at: string
          dados_antes: Json | null
          dados_propostos: Json | null
          decidido_em: string | null
          decidido_por: string | null
          decisao_motivo: string | null
          id: string
          motivo: string | null
          produto_id: string | null
          produto_nome: string
          solicitado_por: string | null
          status: Database["public"]["Enums"]["produto_solicitacao_status"]
          tipo: Database["public"]["Enums"]["produto_solicitacao_tipo"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dados_antes?: Json | null
          dados_propostos?: Json | null
          decidido_em?: string | null
          decidido_por?: string | null
          decisao_motivo?: string | null
          id?: string
          motivo?: string | null
          produto_id?: string | null
          produto_nome: string
          solicitado_por?: string | null
          status?: Database["public"]["Enums"]["produto_solicitacao_status"]
          tipo: Database["public"]["Enums"]["produto_solicitacao_tipo"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          dados_antes?: Json | null
          dados_propostos?: Json | null
          decidido_em?: string | null
          decidido_por?: string | null
          decisao_motivo?: string | null
          id?: string
          motivo?: string | null
          produto_id?: string | null
          produto_nome?: string
          solicitado_por?: string | null
          status?: Database["public"]["Enums"]["produto_solicitacao_status"]
          tipo?: Database["public"]["Enums"]["produto_solicitacao_tipo"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "produto_solicitacoes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      produtos: {
        Row: {
          ativo: boolean
          categoria: string
          codigo_barras: string | null
          codigo_caixa: string | null
          created_at: string
          dias_seguranca: number
          estoque_atual: number
          estoque_inicial: number
          estoque_minimo: number
          fornecido_hrj: boolean
          id: string
          local_padrao_id: string | null
          nome: string
          unidade_medida: string
          unidades_por_caixa: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria?: string
          codigo_barras?: string | null
          codigo_caixa?: string | null
          created_at?: string
          dias_seguranca?: number
          estoque_atual?: number
          estoque_inicial?: number
          estoque_minimo?: number
          fornecido_hrj?: boolean
          id?: string
          local_padrao_id?: string | null
          nome: string
          unidade_medida?: string
          unidades_por_caixa?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          categoria?: string
          codigo_barras?: string | null
          codigo_caixa?: string | null
          created_at?: string
          dias_seguranca?: number
          estoque_atual?: number
          estoque_inicial?: number
          estoque_minimo?: number
          fornecido_hrj?: boolean
          id?: string
          local_padrao_id?: string | null
          nome?: string
          unidade_medida?: string
          unidades_por_caixa?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "produtos_local_padrao_id_fkey"
            columns: ["local_padrao_id"]
            isOneToOne: false
            referencedRelation: "locais_estoque"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      requisicao_alteracoes: {
        Row: {
          acao: string
          alterado_por: string
          cargo: Database["public"]["Enums"]["user_cargo"]
          created_at: string
          id: string
          item_id: string | null
          observacao: string
          produto_novo_id: string | null
          produto_original_id: string | null
          quantidade_nova: number | null
          quantidade_original: number | null
          requisicao_id: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          alterado_por: string
          cargo: Database["public"]["Enums"]["user_cargo"]
          created_at?: string
          id?: string
          item_id?: string | null
          observacao: string
          produto_novo_id?: string | null
          produto_original_id?: string | null
          quantidade_nova?: number | null
          quantidade_original?: number | null
          requisicao_id: string
        }
        Update: {
          acao?: string
          alterado_por?: string
          cargo?: Database["public"]["Enums"]["user_cargo"]
          created_at?: string
          id?: string
          item_id?: string | null
          observacao?: string
          produto_novo_id?: string | null
          produto_original_id?: string | null
          quantidade_nova?: number | null
          quantidade_original?: number | null
          requisicao_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "requisicao_alteracoes_produto_novo_id_fkey"
            columns: ["produto_novo_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requisicao_alteracoes_produto_original_id_fkey"
            columns: ["produto_original_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requisicao_alteracoes_requisicao_id_fkey"
            columns: ["requisicao_id"]
            isOneToOne: false
            referencedRelation: "requisicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      requisicao_itens: {
        Row: {
          codigo: string | null
          created_at: string
          id: string
          produto_id: string
          quantidade_liberada: number | null
          quantidade_solicitada: number
          requisicao_id: string
        }
        ComputedFields: never
        Insert: {
          codigo?: string | null
          created_at?: string
          id?: string
          produto_id: string
          quantidade_liberada?: number | null
          quantidade_solicitada: number
          requisicao_id: string
        }
        Update: {
          codigo?: string | null
          created_at?: string
          id?: string
          produto_id?: string
          quantidade_liberada?: number | null
          quantidade_solicitada?: number
          requisicao_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "requisicao_itens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requisicao_itens_requisicao_id_fkey"
            columns: ["requisicao_id"]
            isOneToOne: false
            referencedRelation: "requisicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      requisicoes: {
        Row: {
          arquivado_em: string | null
          arquivado_por: string | null
          cancelada_em: string | null
          created_at: string
          dado_teste: boolean
          data: string
          extra: boolean
          id: string
          liberada_em: string | null
          numero: number
          observacao: string | null
          requisitante: string
          responsavel_liberacao: string | null
          setor: string
          status: Database["public"]["Enums"]["requisicao_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          cancelada_em?: string | null
          created_at?: string
          dado_teste?: boolean
          data?: string
          extra?: boolean
          id?: string
          liberada_em?: string | null
          numero?: number
          observacao?: string | null
          requisitante: string
          responsavel_liberacao?: string | null
          setor: string
          status?: Database["public"]["Enums"]["requisicao_status"]
          updated_at?: string
        }
        Update: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          cancelada_em?: string | null
          created_at?: string
          dado_teste?: boolean
          data?: string
          extra?: boolean
          id?: string
          liberada_em?: string | null
          numero?: number
          observacao?: string | null
          requisitante?: string
          responsavel_liberacao?: string | null
          setor?: string
          status?: Database["public"]["Enums"]["requisicao_status"]
          updated_at?: string
        }
        Relationships: []
      }
      responsaveis: {
        Row: {
          ativo: boolean
          cargo: string | null
          created_at: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cargo?: string | null
          created_at?: string
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean
          cargo?: string | null
          created_at?: string
          id?: string
          nome?: string
        }
        Relationships: []
      }
      reunioes: {
        Row: {
          ata: string
          created_at: string
          data: string
          id: string
          participantes: string
          pauta: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ata?: string
          created_at?: string
          data: string
          id?: string
          participantes?: string
          pauta?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          ata?: string
          created_at?: string
          data?: string
          id?: string
          participantes?: string
          pauta?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      sessoes: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          token: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          token: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          token?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      setores: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      usuarios: {
        Row: {
          ativo: boolean
          auth_user_id: string | null
          cargo: Database["public"]["Enums"]["user_cargo"]
          created_at: string
          id: string
          nome: string
          senha_hash: string
          setor: string | null
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          auth_user_id?: string | null
          cargo?: Database["public"]["Enums"]["user_cargo"]
          created_at?: string
          id?: string
          nome: string
          senha_hash: string
          setor?: string | null
          updated_at?: string
          username: string
        }
        Update: {
          ativo?: boolean
          auth_user_id?: string | null
          cargo?: Database["public"]["Enums"]["user_cargo"]
          created_at?: string
          id?: string
          nome?: string
          senha_hash?: string
          setor?: string | null
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      validade_solicitacoes: {
        Row: {
          created_at: string
          decidido_em: string | null
          decidido_por: string | null
          decisao_motivo: string | null
          id: string
          lote_id: string
          motivo: string
          produto_id: string
          solicitado_por: string
          status: Database["public"]["Enums"]["ajuste_status"]
          validade_antiga: string | null
          validade_nova: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decisao_motivo?: string | null
          id?: string
          lote_id: string
          motivo: string
          produto_id: string
          solicitado_por: string
          status?: Database["public"]["Enums"]["ajuste_status"]
          validade_antiga?: string | null
          validade_nova: string
        }
        Update: {
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decisao_motivo?: string | null
          id?: string
          lote_id?: string
          motivo?: string
          produto_id?: string
          solicitado_por?: string
          status?: Database["public"]["Enums"]["ajuste_status"]
          validade_antiga?: string | null
          validade_nova?: string
        }
        Relationships: [
          {
            foreignKeyName: "validade_solicitacoes_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "validade_solicitacoes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aprovar_ajuste: {
        Args: { _ajuste_id: string; _responsavel: string }
        Returns: undefined
      }
      aprovar_produto_solicitacao: {
        Args: { _responsavel: string; _solicitacao_id: string }
        Returns: undefined
      }
      arquivar_dados_antigos: { Args: { _dias?: number }; Returns: Json }
      assistente_consulta: {
        Args: {
          _ate: string
          _categoria: string
          _de: string
          _hash: string
          _limite: number
          _pagina: number
          _produto: string
          _recurso: string
        }
        Returns: Json
      }
      assistente_dados: {
        Args: {
          _ate: string
          _categoria: string
          _de: string
          _limite: number
          _offset: number
          _produto: string
          _recurso: string
        }
        Returns: Json
      }
      assistente_gerar_chave: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      assistente_mestre: { Args: Record<PropertyKey, never>; Returns: string }
      assistente_produtos: {
        Args: { _categoria: string; _produto: string }
        Returns: {
          ativo: boolean
          categoria: string
          codigo_barras: string | null
          codigo_caixa: string | null
          created_at: string
          dias_seguranca: number
          estoque_atual: number
          estoque_inicial: number
          estoque_minimo: number
          fornecido_hrj: boolean
          id: string
          local_padrao_id: string | null
          nome: string
          unidade_medida: string
          unidades_por_caixa: number
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "produtos"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      assistente_revogar_chave: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      assistente_status: { Args: Record<PropertyKey, never>; Returns: Json }
      assistente_teto: { Args: { unidade: string; v: number }; Returns: number }
      atualizar_usuario: {
        Args: {
          _ativo: boolean
          _cargo: Database["public"]["Enums"]["user_cargo"]
          _id: string
          _nome: string
          _senha: string
          _setor: string
          _token: string
          _username: string
        }
        Returns: undefined
      }
      auditoria_estoque: {
        Args: Record<PropertyKey, never>
        Returns: {
          categoria: string
          diferenca_inexplicada: number
          diferenca_lotes: number
          entradas_pos: number
          estoque_produto: number
          inventario_fechado_em: string
          inventario_id: string
          inventario_titulo: string
          nome: string
          produto_id: string
          qtd_mov_pos: number
          saidas_pos: number
          saldo_esperado: number
          saldo_inventario: number
          soma_lotes: number
          unidade: string
        }[]
      }
      cancelar_requisicao: {
        Args: { _requisicao_id: string }
        Returns: undefined
      }
      criar_entrada_lote: {
        Args: {
          _chave_idempotencia?: string
          _custo_unitario: number
          _fornecedor: string
          _local_id: string
          _observacao: string
          _produto_id: string
          _quantidade: number
          _responsavel: string
          _validade: string
        }
        Returns: string
      }
      criar_inventario: {
        Args: {
          _categoria?: string
          _produto_ids?: string[]
          _tipo: Database["public"]["Enums"]["inventario_tipo"]
          _titulo: string
        }
        Returns: string
      }
      criar_requisicao_com_itens: {
        Args: {
          _extra: boolean
          _itens: Json
          _observacao: string
          _requisitante: string
          _setor: string
        }
        Returns: {
          arquivado_em: string | null
          arquivado_por: string | null
          cancelada_em: string | null
          created_at: string
          dado_teste: boolean
          data: string
          extra: boolean
          id: string
          liberada_em: string | null
          numero: number
          observacao: string | null
          requisitante: string
          responsavel_liberacao: string | null
          setor: string
          status: Database["public"]["Enums"]["requisicao_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "requisicoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      criar_usuario: {
        Args: {
          _ativo: boolean
          _cargo: Database["public"]["Enums"]["user_cargo"]
          _nome: string
          _senha: string
          _setor: string
          _token: string
          _username: string
        }
        Returns: string
      }
      decidir_alteracao_validade: {
        Args: { _aprovar: boolean; _id: string; _motivo: string }
        Returns: undefined
      }
      devolver_emprestimo: {
        Args: {
          _data: string
          _id: string
          _local_id?: string
          _lote_id?: string
          _responsavel: string
        }
        Returns: undefined
      }
      editar_entrada_lote: {
        Args: {
          _custo_unitario: number
          _fornecedor: string
          _lote_id: string
          _observacao: string
          _quantidade: number
          _validade: string
        }
        Returns: undefined
      }
      editar_fornecedor_lote: {
        Args: { _fornecedor: string; _lote_id: string }
        Returns: undefined
      }
      editar_itens_requisicao: {
        Args: { _itens: Json; _observacao: string; _requisicao_id: string }
        Returns: undefined
      }
      emprestimo_baixar: {
        Args: {
          _local_id: string
          _lote_id: string
          _observacao: string
          _produto_id: string
          _quantidade: number
          _responsavel: string
        }
        Returns: undefined
      }
      emprestimo_entrar: {
        Args: {
          _local_id: string
          _observacao: string
          _produto_id: string
          _quantidade: number
          _responsavel: string
        }
        Returns: string
      }
      excluir_usuario: {
        Args: { _id: string; _token: string }
        Returns: undefined
      }
      exigir_mestre: { Args: { _token: string }; Returns: string }
      fechar_inventario: {
        Args: { _inventario_id: string }
        Returns: undefined
      }
      followup_estoquista: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      followup_gestor: { Args: Record<PropertyKey, never>; Returns: boolean }
      followup_responsaveis: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nome: string
        }[]
      }
      followup_usuario: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hrj_produtos: {
        Args: Record<PropertyKey, never>
        Returns: {
          atualizado_em: string
          codigo: string
          codigo_barras: string
          consumo_15d: number
          consumo_30d: number
          consumo_7d: number
          estoque_minimo: number
          nome: string
          saldo_atual: number
          unidade_medida: string
        }[]
      }
      is_app_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      liberar_requisicao: {
        Args: {
          _liberacoes?: Json
          _requisicao_id: string
          _responsavel: string
        }
        Returns: undefined
      }
      limpar_dados_teste_seguros: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      listar_usuarios: {
        Args: { _token: string }
        Returns: {
          ativo: boolean
          cargo: Database["public"]["Enums"]["user_cargo"]
          id: string
          nome: string
          setor: string
          username: string
        }[]
      }
      login_usuario: {
        Args: { _senha: string; _username: string }
        Returns: {
          ativo: boolean
          cargo: Database["public"]["Enums"]["user_cargo"]
          id: string
          nome: string
          setor: string
          token: string
          username: string
        }[]
      }
      nf_ja_importada: {
        Args: { _chave: string }
        Returns: {
          existe: boolean
          numero: string
        }[]
      }
      recusar_ajuste: {
        Args: { _ajuste_id: string; _motivo: string; _responsavel: string }
        Returns: undefined
      }
      recusar_produto_solicitacao: {
        Args: { _motivo: string; _responsavel: string; _solicitacao_id: string }
        Returns: undefined
      }
      registrar_avaria_pos_chegada: {
        Args: {
          _data: string
          _local_id: string
          _lote_id: string
          _motivo: string
          _observacao: string
          _produto_id: string
          _quantidade: number
          _tipo: Database["public"]["Enums"]["avaria_tipo"]
          _valor_estimado: number
        }
        Returns: string
      }
      registrar_emprestimo: {
        Args: {
          _data_emprestimo: string
          _destino: string
          _local_id: string
          _lote_id: string
          _observacao: string
          _origem: string
          _previsao_devolucao: string
          _produto_id: string
          _produto_nome: string
          _quantidade: number
          _responsavel: string
          _tipo: Database["public"]["Enums"]["emprestimo_tipo"]
          _unidade_medida: string
        }
        Returns: string
      }
      registrar_saida_fefo: {
        Args: {
          _local_id: string
          _observacao: string
          _produto_id: string
          _quantidade: number
          _responsavel: string
        }
        Returns: undefined
      }
      resumo_uso_banco: { Args: Record<PropertyKey, never>; Returns: Json }
      solicitar_alteracao_validade: {
        Args: { _lote_id: string; _motivo: string; _validade_nova: string }
        Returns: string
      }
      usuario_somente_leitura: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      ajuste_status: "pendente" | "aprovado" | "recusado"
      ajuste_tipo: "entrada" | "saida" | "correcao"
      app_role: "admin" | "estoquista" | "leitor"
      avaria_momento: "na_chegada" | "depois_chegada" | "nao_chegou"
      avaria_status:
        | "pendente"
        | "comunicado"
        | "em_analise"
        | "aprovado"
        | "recusado"
        | "descontado"
        | "resolvido"
      avaria_tipo:
        | "vencido"
        | "quebrado"
        | "danificado"
        | "perda_operacional"
        | "divergencia_contagem"
        | "outro"
        | "nao_entregue"
      emprestimo_status: "pendente" | "devolvido" | "atrasado"
      emprestimo_tipo: "emprestamos" | "tomamos_emprestado"
      inventario_status: "aberto" | "em_conferencia" | "fechado"
      inventario_tipo: "rapido" | "parcial" | "completo"
      produto_solicitacao_status: "pendente" | "aprovado" | "recusado"
      produto_solicitacao_tipo: "inclusao" | "edicao" | "exclusao"
      requisicao_status: "pendente" | "liberada" | "cancelada"
      user_cargo:
        | "mestre"
        | "estoquista"
        | "lider"
        | "requisitante"
        | "assistente_ia"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      ajuste_status: ["pendente", "aprovado", "recusado"],
      ajuste_tipo: ["entrada", "saida", "correcao"],
      app_role: ["admin", "estoquista", "leitor"],
      avaria_momento: ["na_chegada", "depois_chegada", "nao_chegou"],
      avaria_status: [
        "pendente",
        "comunicado",
        "em_analise",
        "aprovado",
        "recusado",
        "descontado",
        "resolvido",
      ],
      avaria_tipo: [
        "vencido",
        "quebrado",
        "danificado",
        "perda_operacional",
        "divergencia_contagem",
        "outro",
        "nao_entregue",
      ],
      emprestimo_status: ["pendente", "devolvido", "atrasado"],
      emprestimo_tipo: ["emprestamos", "tomamos_emprestado"],
      inventario_status: ["aberto", "em_conferencia", "fechado"],
      inventario_tipo: ["rapido", "parcial", "completo"],
      produto_solicitacao_status: ["pendente", "aprovado", "recusado"],
      produto_solicitacao_tipo: ["inclusao", "edicao", "exclusao"],
      requisicao_status: ["pendente", "liberada", "cancelada"],
      user_cargo: [
        "mestre",
        "estoquista",
        "lider",
        "requisitante",
        "assistente_ia",
      ],
    },
  },
} as const
