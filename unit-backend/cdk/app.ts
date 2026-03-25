import * as cdk from 'aws-cdk-lib'
import { BombermanBackendStack } from './bomberman-backend-stack'

const app = new cdk.App()
new BombermanBackendStack(app, 'BombermanBackendStack')
