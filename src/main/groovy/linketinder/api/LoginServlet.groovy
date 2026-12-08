package linketinder.api

import groovy.json.JsonOutput
import groovy.json.JsonSlurper
import linketinder.controller.AuthController

import javax.servlet.annotation.WebServlet
import javax.servlet.http.HttpServlet
import javax.servlet.http.HttpServletRequest
import javax.servlet.http.HttpServletResponse

@WebServlet(name = "LoginServlet", urlPatterns = "/api/login")
class LoginServlet extends HttpServlet {

    private AuthController authController

    @Override
    void init() {
        this.authController = new AuthController()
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
            def dados = new JsonSlurper().parseText(request.getReader().getText())
            def usuario = authController.login(dados.email?.toString(), dados.senha?.toString())

            if (usuario != null) {
                response.setStatus(HttpServletResponse.SC_OK)
                response.getWriter().write(JsonOutput.toJson(usuario))
            } else {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED)
                response.getWriter().write(JsonOutput.toJson([erro: "E-mail ou senha inválidos."]))
            }
        } catch (IllegalArgumentException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
            response.getWriter().write(JsonOutput.toJson([erro: e.message]))
        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro interno no login: " + e.message]))
        }
    }

    private void setAccessControlHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type")
    }
}