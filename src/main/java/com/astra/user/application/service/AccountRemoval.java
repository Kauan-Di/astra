package com.astra.user.application.service;

import com.astra.user.application.port.out.BeforeUserDeletionPort;
import com.astra.user.application.port.out.DeleteUserPort;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
class AccountRemoval {

    private final List<BeforeUserDeletionPort> beforeUserDeletionPorts;
    private final DeleteUserPort deleteUserPort;

    AccountRemoval(List<BeforeUserDeletionPort> beforeUserDeletionPorts, DeleteUserPort deleteUserPort) {
        this.beforeUserDeletionPorts = beforeUserDeletionPorts;
        this.deleteUserPort = deleteUserPort;
    }

    void remove(UUID userId) {
        beforeUserDeletionPorts.forEach(port -> port.beforeDeletion(userId));
        deleteUserPort.delete(userId);
    }
}
