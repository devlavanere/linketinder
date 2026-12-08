package linketinder.dao

import linketinder.model.Competencia

import java.sql.Connection
import java.sql.PreparedStatement
import java.sql.ResultSet
import java.sql.SQLException
import java.sql.Statement

class CompetenciaDAO {

    List<Competencia> listarTodas() {
        List<Competencia> lista = []
        String sql = "SELECT id, nome FROM competencias ORDER BY nome ASC"
        try {
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->
                conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
                    ResultSet rs = stmt.executeQuery()
                    while (rs.next()) {
                        lista.add(new Competencia(id: rs.getInt("id"), nome: rs.getString("nome")))
                    }
                }
            }
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao listar competências.", erro)
        }
        return lista
    }

    void vincularAoCandidato(int idCandidato, List<String> nomesCompetencias) {
        String sqlBusca = "SELECT id FROM competencias WHERE LOWER(nome) = LOWER(?)"
        String sqlInsere = "INSERT INTO competencias (nome) VALUES (?)"
        String sqlVinculo = "INSERT INTO candidato_competencia (id_candidato, id_competencia) VALUES (?, ?) ON CONFLICT DO NOTHING"

        try {
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->
                nomesCompetencias.each { String rawNome ->
                    String nomeLimpo = rawNome?.trim()
                    if (!nomeLimpo) return

                    int idComp = -1
                    conn.prepareStatement(sqlBusca).withCloseable { PreparedStatement stmt ->
                        stmt.setString(1, nomeLimpo)
                        ResultSet rs = stmt.executeQuery()
                        if (rs.next()) idComp = rs.getInt("id")
                    }

                    if (idComp == -1) {
                        conn.prepareStatement(sqlInsere, Statement.RETURN_GENERATED_KEYS).withCloseable { PreparedStatement stmt ->
                            stmt.setString(1, nomeLimpo)
                            stmt.executeUpdate()
                            ResultSet rsKeys = stmt.getGeneratedKeys()
                            if (rsKeys.next()) idComp = rsKeys.getInt(1)
                        }
                    }

                    if (idComp != -1) {
                        conn.prepareStatement(sqlVinculo).withCloseable { PreparedStatement stmt ->
                            stmt.setInt(1, idCandidato)
                            stmt.setInt(2, idComp)
                            stmt.executeUpdate()
                        }
                    }
                }
            }
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao vincular competências ao candidato.", erro)
        }
    }

    Integer buscarCandidatoIdPorEmail(String email) {
        String sql = "SELECT id FROM candidatos WHERE email = ?"
        try {
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->
                conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
                    stmt.setString(1, email)
                    ResultSet rs = stmt.executeQuery()
                    if (rs.next()) return rs.getInt("id")
                }
            }
            return null
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao buscar candidato por e-mail.", erro)
        }
    }
}