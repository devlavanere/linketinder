package linketinder.api

import groovy.json.JsonOutput
import groovy.json.JsonSlurper
import linketinder.controller.CompetenciaController

import javax.servlet.annotation.WebServlet
import javax.servlet.http.HttpServlet
import javax.servlet.http.HttpServletRequest
import javax.servlet.http.HttpServletResponse

@WebServlet(name = "CompetenciaServlet", urlPatterns = "/api/competencias")
class CompetenciaServlet extends HttpServlet {

    private CompetenciaController competenciaController

    @Override
    void init() {
        this.competenciaController = new CompetenciaController()
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setStatus(HttpServletResponse.SC_NO_CONTENT)
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            def lista = competenciaController.listar().collect { [id: it.id, nome: it.nome] }
            response.setStatus(HttpServletResponse.SC_OK)
            response.getWriter().write(JsonOutput.toJson(lista))
        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro ao listar competências: " + e.message]))
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        request.setCharacterEncoding("UTF-8")
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            def dados = new JsonSlurper().parseText(request.getReader().getText())
            Integer idCandidato = dados.idCandidato ? (dados.idCandidato as Integer) : null
            String email = dados.email?.toString()
            List<String> competencias = (dados.competencias ?: [])*.toString()

            competenciaController.vincular(idCandidato, email, competencias)

            response.setStatus(HttpServletResponse.SC_CREATED)
            response.getWriter().write(JsonOutput.toJson([mensagem: "Competências vinculadas com sucesso!"]))
        } catch (IllegalArgumentException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
            response.getWriter().write(JsonOutput.toJson([erro: e.message]))
        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro interno ao salvar competências: " + e.message]))
        }
    }

    private void setAccessControlHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type")
    }
}