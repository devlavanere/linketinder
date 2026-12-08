package linketinder.dao

import linketinder.dao.interfaces.IMatchDAO

import java.sql.Connection
import java.sql.PreparedStatement
import java.sql.ResultSet
import java.sql.SQLException

class CurtidaDAO implements IMatchDAO {

    boolean curtirVaga(int idCandidato, int idVaga) {
        try {
            boolean isMatch = false
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->
                inserirCurtidaCandidato(conn, idCandidato, idVaga)

                if (verificarEmpresaCurtiuCandidato(conn, idCandidato, idVaga)) {
                    isMatch = true
                    registrarMatch(conn, idCandidato, idVaga)
                }
            }
            return isMatch
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao processar a curtida do candidato.", erro)
        }
    }

    boolean curtirCandidato(int idEmpresa, int idCandidato) {
        curtirCandidato(idEmpresa, idCandidato, null)
    }

    boolean curtirCandidato(int idEmpresa, int idCandidato, Integer idRecrutador) {
        try {
            boolean isMatch = false
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->

                inserirCurtidaEmpresa(conn, idEmpresa, idCandidato, idRecrutador)

                List<Integer> vagasComMatch = buscarVagasParaMatch(conn, idEmpresa, idCandidato)

                if (!vagasComMatch.isEmpty()) {
                    isMatch = true
                    vagasComMatch.each { int idVaga ->
                        registrarMatch(conn, idCandidato, idVaga)
                    }
                }
            }
            return isMatch
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao processar a curtida da empresa.", erro)
        }
    }

    // MÉTODOS PRIVADOS AUXILIARES (Funções Pequenas, SRP e DRY)

    private void inserirCurtidaCandidato(Connection conn, int idCandidato, int idVaga) throws SQLException {
        String sql = "INSERT INTO curtidas_candidatos (id_candidato, id_vaga) VALUES (?, ?) ON CONFLICT DO NOTHING"
        conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
            stmt.setInt(1, idCandidato)
            stmt.setInt(2, idVaga)
            stmt.executeUpdate()
        }
    }

    private void inserirCurtidaEmpresa(Connection conn, int idEmpresa, int idCandidato, Integer idRecrutador) throws SQLException {
        String sql = "INSERT INTO curtidas_empresas (id_empresa, id_candidato, id_recrutador) VALUES (?, ?, ?) ON CONFLICT DO NOTHING"
        conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
            stmt.setInt(1, idEmpresa)
            stmt.setInt(2, idCandidato)
            stmt.setObject(3, idRecrutador, java.sql.Types.INTEGER)
            stmt.executeUpdate()
        }
    }

    private boolean verificarEmpresaCurtiuCandidato(Connection conn, int idCandidato, int idVaga) throws SQLException {
        String sql = """
            SELECT 1 FROM vagas v
            JOIN curtidas_empresas ce ON ce.id_empresa = v.id_empresa
            WHERE v.id = ? AND ce.id_candidato = ? 
        """
        boolean curtiu = false
        conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
            stmt.setInt(1, idVaga)
            stmt.setInt(2, idCandidato)
            ResultSet rs = stmt.executeQuery()
            curtiu = rs.next()
        }
        return curtiu
    }

    private List<Integer> buscarVagasParaMatch(Connection conn, int idEmpresa, int idCandidato) throws SQLException {
        List<Integer> vagas = []
        String sql = """
            SELECT v.id AS id_vaga FROM vagas v
            JOIN curtidas_candidatos cc ON cc.id_vaga = v.id
            WHERE v.id_empresa = ? AND cc.id_candidato = ?
        """
        conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
            stmt.setInt(1, idEmpresa)
            stmt.setInt(2, idCandidato)
            ResultSet rs = stmt.executeQuery()
            while (rs.next()) {
                vagas.add(rs.getInt("id_vaga"))
            }
        }
        return vagas
    }

    // DRY Aplicado: Esse método é chamado por ambas as lógicas de Match!
    private void registrarMatch(Connection conn, int idCandidato, int idVaga) throws SQLException {
        String sql = "INSERT INTO matches (id_candidato, id_vaga) VALUES (?, ?) ON CONFLICT DO NOTHING"
        conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
            stmt.setInt(1, idCandidato)
            stmt.setInt(2, idVaga)
            stmt.executeUpdate()
        }
    }

    List listarMatchesCandidato(int idCandidato) {
        List resultado = []
        String sql = """
            SELECT m.id AS id_match, v.id AS id_vaga, v.nome AS titulo_vaga,
                   e.id AS id_empresa, e.nome AS nome_empresa, e.email AS email_empresa, e.descricao AS descricao_empresa
            FROM matches m
            JOIN vagas v ON m.id_vaga = v.id
            JOIN empresas e ON v.id_empresa = e.id
            WHERE m.id_candidato = ?
        """
        try {
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->
                conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
                    stmt.setInt(1, idCandidato)
                    ResultSet rs = stmt.executeQuery()
                    while (rs.next()) {
                        resultado.add([
                                idMatch         : rs.getInt("id_match"),
                                idVaga          : rs.getInt("id_vaga"),
                                tituloVaga      : rs.getString("titulo_vaga"),
                                idEmpresa       : rs.getInt("id_empresa"),
                                nomeEmpresa     : rs.getString("nome_empresa"),
                                emailEmpresa    : rs.getString("email_empresa"),
                                descricaoEmpresa: rs.getString("descricao_empresa")
                        ])
                    }
                }
            }
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao listar matches do candidato.", erro)
        }
        return resultado
    }

    List listarMatchesEmpresa(int idEmpresa) {
        List resultado = []
        String sql = """
            SELECT m.id AS id_match, v.id AS id_vaga, v.nome AS titulo_vaga,
                   c.id AS id_candidato, c.nome AS nome_candidato, c.sobrenome AS sobrenome_candidato,
                   c.email AS email_candidato, c.descricao AS descricao_candidato
            FROM matches m
            JOIN vagas v ON m.id_vaga = v.id
            JOIN candidatos c ON m.id_candidato = c.id
            WHERE v.id_empresa = ?
        """
        try {
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->
                conn.prepareStatement(sql).withCloseable { PreparedStatement stmt ->
                    stmt.setInt(1, idEmpresa)
                    ResultSet rs = stmt.executeQuery()
                    while (rs.next()) {
                        resultado.add([
                                idMatch           : rs.getInt("id_match"),
                                idVaga            : rs.getInt("id_vaga"),
                                tituloVaga        : rs.getString("titulo_vaga"),
                                idCandidato       : rs.getInt("id_candidato"),
                                nomeCandidato     : "${rs.getString('nome_candidato')} ${rs.getString('sobrenome_candidato')}".trim(),
                                emailCandidato    : rs.getString("email_candidato"),
                                descricaoCandidato: rs.getString("descricao_candidato")
                        ])
                    }
                }
            }
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao listar matches da empresa.", erro)
        }
        return resultado
    }
}