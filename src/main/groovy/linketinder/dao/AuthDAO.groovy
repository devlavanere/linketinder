package linketinder.dao

import java.sql.Connection
import java.sql.PreparedStatement
import java.sql.ResultSet
import java.sql.SQLException

class AuthDAO {

    Map autenticar(String email, String senha) {
        String sqlCandidato = "SELECT id, nome FROM candidatos WHERE email = ? AND senha = ?"
        String sqlEmpresa = "SELECT id, nome FROM empresas WHERE email = ? AND senha = ?"
        Map usuarioAutenticado = null

        try {
            ConnectionFactory.instance.criarConexao("POSTGRES").withCloseable { Connection conn ->
                conn.prepareStatement(sqlCandidato).withCloseable { PreparedStatement stmt ->
                    stmt.setString(1, email)
                    stmt.setString(2, senha)
                    ResultSet rs = stmt.executeQuery()
                    if (rs.next()) {
                        usuarioAutenticado = [
                                id  : rs.getInt("id"),
                                tipo: "candidato",
                                nome: rs.getString("nome")
                        ]
                    }
                }

                if (usuarioAutenticado == null) {
                    conn.prepareStatement(sqlEmpresa).withCloseable { PreparedStatement stmt ->
                        stmt.setString(1, email)
                        stmt.setString(2, senha)
                        ResultSet rs = stmt.executeQuery()
                        if (rs.next()) {
                            usuarioAutenticado = [
                                    id  : rs.getInt("id"),
                                    tipo: "empresa",
                                    nome: rs.getString("nome")
                            ]
                        }
                    }
                }
            }
            return usuarioAutenticado
        } catch (SQLException erro) {
            throw new RuntimeException("Falha ao autenticar usuário no banco de dados.", erro)
        }
    }
}