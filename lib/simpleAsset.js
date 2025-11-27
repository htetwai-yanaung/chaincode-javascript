/*
 * Copyright IBM Corp. All Rights Reserved.
 *
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';

const { Contract } = require('fabric-contract-api');

class SimpleAsset extends Contract {

    async initLedger(ctx) {
        const users = [
            {
                id: '1',
                name: 'Mg Mg',
                balance: 100000,
            },
            {
                id: '2',
                name: 'Ko Ko',
                balance: 150000,
            },
            {
                id: '3',
                name: 'U Aung',
                balance: 200000,
            },
            {
                id: '4',
                name: 'Daw Hla',
                balance: 250000,
            },
        ];

        for (let i = 0; i < users.length; i++) {
            users[i].docType = 'user';
            await ctx.stub.putState(users[i].id, Buffer.from(JSON.stringify(users[i])));
            console.info('Added <--> ', users[i]);
        }
    }

    async getUser(ctx, userId) {
        const userAsBytes = await ctx.stub.getState(userId); // get the car from chaincode state
        if (!userAsBytes || userAsBytes.length === 0) {
            throw new Error(`${userId} does not exist`);
        }
        console.log(userAsBytes.toString());
        return userAsBytes.toString();
    }

    async createUser(ctx, id, name, balance) {
        const user = {
            id,
            docType: 'user',
            name,
            balance: Number(balance),
        };

        await ctx.stub.putState(id, Buffer.from(JSON.stringify(user)));
        return JSON.stringify(user);
    }

    async getAllUsers(ctx) {
        const startKey = '';
        const endKey = '';
        const allResults = [];
        for await (const {key, value} of ctx.stub.getStateByRange(startKey, endKey)) {
            const strValue = Buffer.from(value).toString('utf8');
            let record;
            try {
                record = JSON.parse(strValue);
            } catch (err) {
                console.log(err);
                record = strValue;
            }
            allResults.push({ Key: key, Record: record });
        }
        return JSON.stringify(allResults);
    }

    async updateUser(ctx, id, name, balance) {
        const userAsBytes = await ctx.stub.getState(id);
        if (!userAsBytes || userAsBytes.length === 0) {
            throw new Error(`${id} does not exist`);
        }
        const user = JSON.parse(userAsBytes.toString());
        user.name = name;
        user.balance = Number(balance);

        await ctx.stub.putState(id, Buffer.from(JSON.stringify(user)));
    }

    async deleteUser(ctx, id) {
        const userAsBytes = await ctx.stub.getState(id);
        if (!userAsBytes || userAsBytes.length === 0) {
            throw new Error(`${id} does not exist`);
        }

        return ctx.stub.deleteState(id);
    }

    async balanceTransfer(ctx, fromId, toId, amount){
        const fromUserAsBytes = await ctx.stub.getState(fromId);
        if (!fromUserAsBytes || fromUserAsBytes.length === 0) {
            throw new Error(`${fromId} does not exist`);
        }

        const toUserAsBytes = await ctx.stub.getState(toId);
        if (!toUserAsBytes || toUserAsBytes.length === 0) {
            throw new Error(`${toId} does not exist`);
        }

        const fromUser = JSON.parse(fromUserAsBytes.toString());
        fromUser.balance = Number(fromUser.balance) - Number(amount);
        await ctx.stub.putState(fromId, Buffer.from(JSON.stringify(fromUser)));
        
        const toUser = JSON.parse(toUserAsBytes.toString());
        toUser.balance = Number(toUser.balance) + Number(amount);
        await ctx.stub.putState(toId, Buffer.from(JSON.stringify(toUser)));

        const data = {
            from: fromUser.name,
            to: toUser.name,
            amount: amount
        };
        return JSON.stringify(data);
    }

}

module.exports = SimpleAsset;
