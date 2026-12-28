package com.astra.github.application.port.out;

public interface RevokeAuthorizationPort {

    void revoke(String accessToken);
}
