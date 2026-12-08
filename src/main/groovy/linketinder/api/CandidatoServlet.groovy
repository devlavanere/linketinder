package linketinder.api

import groovy.json.JsonSlurper
import groovy.json.JsonOutput
import javax.servlet.annotation.WebServlet
import javax.servlet.http.HttpServlet
import javax.servlet.http.HttpServletRequest
import javax.servlet.http.HttpServletResponse
import java.time.LocalDate
import java.time.format.DateTimeFormatter

import linketinder.controller.CandidatoController
import linketinder.model.Candidato
import linketinder.model.Competencia

@WebServlet(name = "CandidatoServlet", urlPatterns = "/api/candidatos")
class CandidatoServlet extends HttpServlet {

    private CandidatoController candidatoController

    @Override
    void init() {
        this.candidatoController = new CandidatoController()
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setStatus(HttpServletResponse.SC_NO_CONTENT)
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        request.setCharacterEncoding("UTF-8")
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            String jsonRecebido = request.getReader().getText()

            println "\n---> [Servlet] JSON Recebido em /api/candidatos:"
            println jsonRecebido

            def parser = new JsonSlurper()
            def dados = parser.parseText(jsonRecebido)

            Candidato novo = new Candidato()
            novo.nome = dados.nome
            novo.sobrenome = dados.sobrenome
            novo.email = dados.email
            novo.cpf = dados.cpf
            novo.senha = dados.senha
            novo.pais = dados.pais
            novo.cep = dados.cep
            novo.descricao = dados.descricao

            if (dados.dataNascimento) {
                novo.dataNascimento = LocalDate.parse(dados.dataNascimento.toString(), DateTimeFormatter.ofPattern("yyyy-MM-dd"))
            }

            if (dados.competencias) {
                dados.competencias.each { skill ->
                    novo.competencias.add(new Competencia(nome: skill.toString()))
                }
            }

            boolean sucesso = candidatoController.cadastrar(novo)

            if (sucesso) {
                response.setStatus(HttpServletResponse.SC_CREATED)
                response.getWriter().write(JsonOutput.toJson([
                        id      : novo.id,
                        mensagem: "Candidato cadastrado via Servlet com sucesso!"
                ]))
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
                response.getWriter().write(JsonOutput.toJson([erro: "Falha na validacao das regras de negócio do Linketinder."]))
            }

        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro interno no Servlet: " + e.message]))
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            def candidatos = candidatoController.listar()
            // Princípio do Anonimato: não expõe nome, sobrenome, email, cpf ou idade antes do match
            def resposta = candidatos.collect { c ->
                [
                        id          : c.id,
                        pais        : c.pais,
                        descricao   : c.descricao,
                        competencias: c.competencias?.collect { it.nome } ?: []
                ]
            }

            response.setStatus(HttpServletResponse.SC_OK)
            response.getWriter().write(JsonOutput.toJson(resposta))

        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro ao listar candidatos: " + e.message]))
        }
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            String idStr = request.getParameter("id")
            String cpf = request.getParameter("cpf")

            boolean sucesso = false
            if (idStr) {
                sucesso = candidatoController.deletarPorId(idStr as int)
            } else if (cpf) {
                sucesso = candidatoController.deletar(cpf)
            }

            if (sucesso) {
                response.setStatus(HttpServletResponse.SC_NO_CONTENT)
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
                response.getWriter().write(JsonOutput.toJson([erro: "Candidato não encontrado para exclusão."]))
            }
        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro ao deletar candidato: " + e.message]))
        }
    }

    private void setAccessControlHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Methods", "POST, GET, DELETE, OPTIONS")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type")
    }
}